"""Shared Redis cache for repeated questions.

Rules:
* Redis is optional. If it is down, a small in-process cache is used and
  requests never fail or wait longer than a fraction of a second.
* Answer keys contain a fingerprint of the current manuals and machines, so
  adding, reprocessing or deleting a manual makes old answers unreachable.
* Only grounded solutions are stored. Errors, refusals, photo questions and
  follow-up questions are never cached.
"""
from __future__ import annotations

import asyncio
import hashlib
import json
import time
from collections import OrderedDict
from typing import Any

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.logging import get_logger

logger = get_logger("cache")

_PREFIX = "mendx:v1"

# Changes whenever a manual, its chunks, or a machine name changes.
_FINGERPRINT_SQL = text("""
    SELECT md5(concat_ws('#',
        (SELECT string_agg(concat_ws('|', id, machine_id, title, processing_status,
                                     processing_completed_at), ',' ORDER BY id) FROM manuals),
        (SELECT string_agg(concat_ws('|', id, name, model, manufacturer, is_active),
                           ',' ORDER BY id) FROM machines),
        (SELECT count(*) FROM chunks)
    ))
""")


class _MemoryStore:
    """Bounded LRU store with expiry, used while Redis is unavailable."""

    def __init__(self, maxsize: int = 500) -> None:
        self._maxsize = maxsize
        self._items: OrderedDict[str, tuple[float, str]] = OrderedDict()

    def get(self, key: str) -> str | None:
        item = self._items.get(key)
        if item is None:
            return None
        if item[0] <= time.monotonic():
            del self._items[key]
            return None
        self._items.move_to_end(key)
        return item[1]

    def set(self, key: str, value: str, ttl: int) -> None:
        self._items[key] = (time.monotonic() + ttl, value)
        self._items.move_to_end(key)
        while len(self._items) > self._maxsize:
            self._items.popitem(last=False)


class Cache:
    """JSON cache backed by Redis, with an in-process fallback."""

    _RETRY_SECONDS = 15  # after a failure, leave Redis alone this long

    def __init__(self) -> None:
        self._memory = _MemoryStore()
        self._client: Any = None
        self._loop: Any = None
        self._down_until = 0.0
        self.hits = 0
        self.misses = 0

    @property
    def backend(self) -> str:
        return "memory" if time.monotonic() < self._down_until else "redis"

    def _redis(self) -> Any:
        """Return a pooled client, or None while Redis is marked down."""
        if time.monotonic() < self._down_until:
            return None
        loop = asyncio.get_running_loop()
        if self._client is None or self._loop is not loop:
            import redis.asyncio as aioredis

            self._client = aioredis.from_url(
                settings.REDIS_URL,
                decode_responses=True,
                socket_connect_timeout=0.3,
                socket_timeout=0.3,
            )
            self._loop = loop
        return self._client

    def _mark_down(self, exc: Exception) -> None:
        self._down_until = time.monotonic() + self._RETRY_SECONDS
        logger.warning("cache.redis_unavailable", error=str(exc))

    async def get(self, key: str) -> Any:
        if not settings.CACHE_ENABLED:
            return None
        raw = None
        try:
            client = self._redis()
            if client is not None:
                raw = await client.get(key)
        except Exception as exc:
            self._mark_down(exc)
        if raw is None:
            raw = self._memory.get(key)
        try:
            value = json.loads(raw) if raw is not None else None
        except (TypeError, ValueError):
            value = None
        if value is None:
            self.misses += 1
        else:
            self.hits += 1
        return value

    async def set(self, key: str, value: Any, ttl: int) -> None:
        if not settings.CACHE_ENABLED or ttl <= 0:
            return
        try:
            raw = json.dumps(value)
        except (TypeError, ValueError) as exc:
            logger.warning("cache.not_serialisable", error=str(exc))
            return
        try:
            client = self._redis()
            if client is not None:
                await client.set(key, raw, ex=ttl)
                return
        except Exception as exc:
            self._mark_down(exc)
        self._memory.set(key, raw, ttl)

    async def close(self) -> None:
        client, self._client = self._client, None
        if client is not None:
            try:
                await client.aclose()
            except Exception:
                pass


cache = Cache()


def make_key(kind: str, *parts: Any) -> str:
    """Build a key. Question text is hashed, so it is not readable in Redis."""
    raw = json.dumps(parts, ensure_ascii=False, default=str)
    return f"{_PREFIX}:{kind}:{hashlib.sha256(raw.encode('utf-8')).hexdigest()}"


async def knowledge_fingerprint(db: AsyncSession) -> str | None:
    """Return a hash of the current manuals and machines, or None if unknown.

    Runs in a savepoint so a failure cannot break the caller's transaction.
    """
    if not settings.CACHE_ENABLED:
        return None
    try:
        async with db.begin_nested():
            value = (await db.execute(_FINGERPRINT_SQL)).scalar()
        return value if isinstance(value, str) and value else None
    except Exception as exc:
        logger.warning("cache.fingerprint_failed", error=str(exc))
        return None


def is_cacheable_answer(result: dict) -> bool:
    """Only real, cited repair steps are worth repeating to someone else."""
    return (
        result.get("answer_type") == "solution"
        and bool(result.get("corrective_steps"))
        and bool(result.get("citations"))
    )
