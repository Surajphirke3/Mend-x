"""Sign-up: anyone can ask for an account, an admin must approve it before it works."""
from __future__ import annotations

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from tests.conftest_integration import app_client, db_session  # noqa: F401
from tests.test_integration_auth import _get_admin_token, _seed_admin, _skip_if_no_db

API = "/api/v1/auth"
NEW = {"email": "Ravi@Factory.example", "password": "Machine-42", "full_name": " Ravi Menon ", "role": "technician"}


# ── No database needed ───────────────────────────────────────────────────────

@pytest.fixture
async def bare_client():
    """The app with a database that must not be touched."""
    from app.db.session import get_db
    from app.main import app

    async def _no_db():
        yield None

    app.dependency_overrides[get_db] = _no_db
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        yield client
    app.dependency_overrides.pop(get_db, None)


@pytest.mark.parametrize(
    "change",
    [
        {"role": "manager"},
        {"role": "owner"},
        {"password": "short"},
        {"email": "not-an-email"},
        {"full_name": "   "},
    ],
)
async def test_signup_rejects_bad_details(bare_client: AsyncClient, change: dict) -> None:
    resp = await bare_client.post(f"{API}/signup", json={**NEW, **change})
    assert resp.status_code == 422


async def test_approving_needs_sign_in(bare_client: AsyncClient) -> None:
    path = f"{API}/users/00000000-0000-0000-0000-000000000001"
    assert (await bare_client.post(f"{path}/approve")).status_code == 401
    assert (await bare_client.delete(path)).status_code == 401


# ── With a live database ─────────────────────────────────────────────────────

async def _admin_headers(client: AsyncClient, db: AsyncSession) -> dict:
    return {"Authorization": f"Bearer {await _get_admin_token(client, *await _seed_admin(db))}"}


async def _login(client: AsyncClient, email: str = NEW["email"]):
    return await client.post(f"{API}/login", json={"email": email, "password": NEW["password"]})


@pytest.mark.integration
@pytest.mark.parametrize("role", ["technician", "admin"])
async def test_account_works_only_after_approval(app_client: AsyncClient, db_session: AsyncSession, role: str) -> None:
    _skip_if_no_db()
    admin = await _admin_headers(app_client, db_session)

    made = await app_client.post(f"{API}/signup", json={**NEW, "role": role, "is_active": True})
    assert made.status_code == 201, made.text
    body = made.json()
    assert (body["email"], body["full_name"], body["role"]) == ("ravi@factory.example", "Ravi Menon", role)
    assert body["is_active"] is False and body["waiting"] is True
    assert "password" not in made.text

    blocked = await _login(app_client)
    assert blocked.status_code == 403 and "waiting" in blocked.json()["error"]

    listed = (await app_client.get(f"{API}/users", headers=admin)).json()
    assert [u["email"] for u in listed if u["waiting"]] == ["ravi@factory.example"]

    ok = await app_client.post(f"{API}/users/{body['id']}/approve", headers=admin)
    assert ok.status_code == 200 and ok.json()["is_active"] is True and ok.json()["waiting"] is False

    for typed in (NEW["email"], "ravi@factory.example", "RAVI@factory.example"):
        assert (await _login(app_client, typed)).status_code == 200

    # Approving or declining twice does nothing
    assert (await app_client.post(f"{API}/users/{body['id']}/approve", headers=admin)).status_code == 409
    assert (await app_client.delete(f"{API}/users/{body['id']}", headers=admin)).status_code == 409


@pytest.mark.integration
async def test_wrong_password_does_not_reveal_waiting(app_client: AsyncClient, db_session: AsyncSession) -> None:
    _skip_if_no_db()
    await app_client.post(f"{API}/signup", json=NEW)
    resp = await app_client.post(f"{API}/login", json={"email": NEW["email"], "password": "Wrong-pass-1"})
    assert resp.status_code == 401


@pytest.mark.integration
async def test_same_email_only_once(app_client: AsyncClient, db_session: AsyncSession) -> None:
    _skip_if_no_db()
    assert (await app_client.post(f"{API}/signup", json=NEW)).status_code == 201
    assert (await app_client.post(f"{API}/signup", json={**NEW, "email": "RAVI@factory.example"})).status_code == 409


@pytest.mark.integration
async def test_technician_cannot_approve(app_client: AsyncClient, db_session: AsyncSession) -> None:
    _skip_if_no_db()
    admin = await _admin_headers(app_client, db_session)
    first = (await app_client.post(f"{API}/signup", json=NEW)).json()["id"]
    await app_client.post(f"{API}/users/{first}/approve", headers=admin)
    tech = {"Authorization": f"Bearer {(await _login(app_client)).json()['access_token']}"}

    other = await app_client.post(f"{API}/signup", json={**NEW, "email": "boss@factory.example", "role": "admin"})
    path = f"{API}/users/{other.json()['id']}"
    assert (await app_client.post(f"{path}/approve", headers=tech)).status_code == 403
    assert (await app_client.delete(path, headers=tech)).status_code == 403
    assert (await app_client.get(f"{API}/users", headers=tech)).status_code == 403


@pytest.mark.integration
async def test_declined_person_can_ask_again(app_client: AsyncClient, db_session: AsyncSession) -> None:
    _skip_if_no_db()
    admin = await _admin_headers(app_client, db_session)
    made = (await app_client.post(f"{API}/signup", json=NEW)).json()["id"]
    assert (await app_client.delete(f"{API}/users/{made}", headers=admin)).status_code == 200
    assert (await _login(app_client)).status_code == 401
    assert (await app_client.post(f"{API}/users/{made}/approve", headers=admin)).status_code == 404
    assert (await app_client.post(f"{API}/signup", json=NEW)).status_code == 201


@pytest.mark.integration
async def test_signups_stop_when_too_many_wait(app_client: AsyncClient, db_session: AsyncSession, monkeypatch) -> None:
    _skip_if_no_db()
    monkeypatch.setattr("app.api.routes.auth.MAX_WAITING_SIGNUPS", 1)
    assert (await app_client.post(f"{API}/signup", json=NEW)).status_code == 201
    assert (await app_client.post(f"{API}/signup", json={**NEW, "email": "two@factory.example"})).status_code == 429
