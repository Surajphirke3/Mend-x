"""Tests for the question cache — no Redis, DB or LLM required."""
from __future__ import annotations

import copy
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch
from uuid import uuid4

import pytest

from app.services.cache import Cache, is_cacheable_answer, knowledge_fingerprint, make_key
from app.services.rag.pipeline import RAGPipeline

SOLUTION = {
    "answer_type": "solution",
    "summary": "Replace the coolant pump.",
    "corrective_steps": [{"step_number": 1, "action": "Lock out power", "warning": "LOTO", "citation_ids": ["1"]}],
    "citations": [{"id": "1"}],
    "confidence_level": "HIGH",
}
REFUSAL = {"answer_type": "insufficient_information", "summary": "AI provider error", "citations": [], "corrective_steps": []}


class FakeRedis:
    def __init__(self):
        self.data, self.ttl = {}, {}

    async def get(self, key):
        return self.data.get(key)

    async def set(self, key, value, ex=None):
        self.data[key], self.ttl[key] = value, ex


def _broken_redis():
    client = MagicMock()
    client.get = AsyncMock(side_effect=ConnectionError("down"))
    client.set = AsyncMock(side_effect=ConnectionError("down"))
    return client


def _pipeline(answer=SOLUTION):
    chunk = SimpleNamespace(
        chunk_id=uuid4(), manual_name="Haas VF-4", machine_name="VF-4", page_start=4, page_end=4,
        section_path="Alarms", rrf_score=0.5, content="Alarm 102",
    )
    p = RAGPipeline.__new__(RAGPipeline)
    p.db = AsyncMock()
    p.classifier, p.reranker, p.disambiguator, p.validator = MagicMock(), MagicMock(), MagicMock(), MagicMock()
    p.retriever, p.embedder, p.generator = AsyncMock(), AsyncMock(), AsyncMock()
    p.validator.validate.return_value = SimpleNamespace(is_sufficient=True, evidence_score=0.9, top_chunks=[chunk])
    p.disambiguator.analyze.return_value = SimpleNamespace(is_ambiguous=False, machine_options=[])
    p.generator.generate.side_effect = lambda *a, **k: copy.deepcopy(answer)
    return p


@pytest.fixture
def env():
    """A fresh cache on a fake Redis, plus a fingerprint the test can change."""
    test_cache, redis = Cache(), FakeRedis()
    manuals = SimpleNamespace(value="manuals-v1")

    async def fingerprint(_db):
        return manuals.value

    with patch("redis.asyncio.from_url", return_value=redis), patch(
        "app.services.rag.pipeline.cache", test_cache
    ), patch("app.services.rag.pipeline.knowledge_fingerprint", fingerprint):
        yield SimpleNamespace(cache=test_cache, redis=redis, manuals=manuals)


async def test_redis_round_trip_sets_expiry(env):
    await env.cache.set("k", {"a": 1}, 60)
    assert await env.cache.get("k") == {"a": 1}
    assert env.redis.ttl["k"] == 60


async def test_falls_back_to_memory_when_redis_is_down():
    broken, cache = _broken_redis(), Cache()
    with patch("redis.asyncio.from_url", return_value=broken):
        await cache.set("k", [1, 2], 60)
        assert await cache.get("k") == [1, 2]
    assert cache.backend == "memory"
    assert broken.get.await_count == 0  # not retried on every request


async def test_memory_entries_expire():
    cache = Cache()
    with patch("redis.asyncio.from_url", return_value=_broken_redis()), patch("app.services.cache.time") as clock:
        clock.monotonic.return_value = 100.0
        await cache.set("k", 1, 5)
        clock.monotonic.return_value = 106.0
        assert await cache.get("k") is None


async def test_can_be_switched_off(env):
    with patch("app.services.cache.settings") as s:
        s.CACHE_ENABLED = False
        await env.cache.set("k", 1, 60)
        assert await env.cache.get("k") is None
    assert env.redis.data == {}


async def test_repeat_question_skips_search_and_llm(env):
    p = _pipeline()
    first = await p.query("Alarm 102", machine_name="VF-4")
    second = await p.query("  Alarm   102 ", machine_name="VF-4")
    assert p.generator.generate.await_count == 1
    assert p.embedder.embed_query.await_count == 1
    assert (first["cached"], second["cached"]) == (False, True)
    assert second["corrective_steps"] == first["corrective_steps"]
    assert second["citations"] == first["citations"]


async def test_changed_manuals_give_a_fresh_answer(env):
    p = _pipeline()
    await p.query("Alarm 102")
    env.manuals.value = "manuals-v2"
    assert (await p.query("Alarm 102"))["cached"] is False
    assert p.generator.generate.await_count == 2


@pytest.mark.parametrize("change", [
    {"machine_id": uuid4()}, {"machine_name": "KUKA"}, {"target_language": "hi"}, {"model": "other-model"},
])
async def test_other_machine_language_or_model_is_not_shared(env, change):
    p = _pipeline()
    await p.query("Alarm 102")
    await p.query("Alarm 102", **change)
    assert p.generator.generate.await_count == 2


async def test_letter_case_is_kept(env):
    p = _pipeline()
    await p.query("reads 5 mV")
    await p.query("reads 5 MV")
    assert p.generator.generate.await_count == 2


async def test_follow_up_questions_are_not_cached(env):
    p = _pipeline()
    history = [{"role": "user", "content": "Alarm 102"}]
    await p.query("What next?", conversation_history=history)
    await p.query("What next?", conversation_history=history)
    assert p.generator.generate.await_count == 2
    assert env.redis.data == {}


async def test_photo_questions_are_not_cached(env):
    p = _pipeline()
    with patch("app.services.ai.ocr.extract_visual_fault_data", AsyncMock(return_value={})):
        await p.query("Alarm 102", image_data="abc")
    assert env.redis.data == {}


async def test_errors_and_refusals_are_not_cached(env):
    p = _pipeline(REFUSAL)
    await p.query("Alarm 102")
    await p.query("Alarm 102")
    assert p.generator.generate.await_count == 2
    assert env.redis.data == {}


async def test_no_caching_when_manuals_cannot_be_checked(env):
    env.manuals.value = None
    p = _pipeline()
    await p.query("Alarm 102")
    await p.query("Alarm 102")
    assert p.generator.generate.await_count == 2


async def test_changing_a_result_does_not_change_the_cache(env):
    p = _pipeline()
    await p.query("Alarm 102")
    hit = await p.query("Alarm 102")
    hit["conversation_id"] = "private"
    hit["corrective_steps"].clear()
    again = await p.query("Alarm 102")
    assert "conversation_id" not in again
    assert again["corrective_steps"]


def test_only_cited_solutions_are_cacheable():
    assert is_cacheable_answer(SOLUTION)
    assert not is_cacheable_answer({**SOLUTION, "citations": []})
    assert not is_cacheable_answer({**SOLUTION, "corrective_steps": []})
    assert not is_cacheable_answer(REFUSAL)


def test_question_text_is_not_readable_in_the_key():
    assert "102" not in make_key("answer", "Alarm 102").split(":")[2]
    assert make_key("answer", "ab", "c") != make_key("answer", "a", "bc")


async def test_fingerprint_failure_is_safe():
    assert await knowledge_fingerprint(MagicMock(begin_nested=MagicMock(side_effect=RuntimeError("db down")))) is None
