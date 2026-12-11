"""End-to-end integration tests for Pushkaralu Sahayak FastAPI backend and AI pipeline."""

from __future__ import annotations

import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

# Ensure test run uses local fallback safely without mutating production MongoDB
os.environ.setdefault("USE_LOCAL_DB_FALLBACK", "true")

from backend.app.config.settings import get_settings
from backend.app.database.mongodb import db_manager
from backend.app.main import app
from scripts.seed_database import seed


@pytest.fixture(scope="module")
def client(tmp_path_factory):
    import asyncio
    test_db = tmp_path_factory.mktemp("pushkaralu_test_db") / "test_local_db.json"
    os.environ["LOCAL_DB_PATH"] = str(test_db)
    db_manager.db = None
    asyncio.run(seed())
    with TestClient(app) as c:
        yield c


def _login(client: TestClient, identifier: str, password: str) -> str:
    res = client.post("/api/auth/login", json={"identifier": identifier, "password": password})
    assert res.status_code == 200, res.text
    return res.json()["access_token"]


def test_health_endpoint(client: TestClient):
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert set(body["supported_languages"]) == {"te", "ta", "en", "hi"}


def test_auth_and_role_restrictions(client: TestClient):
    cfg = get_settings()

    # Unauthorized request must fail
    assert client.get("/api/volunteer/dashboard").status_code == 401
    assert client.get("/api/admin/dashboard").status_code == 401

    # Volunteer login
    vol_token = _login(client, cfg.SEED_VOLUNTEER_USERNAME, cfg.SEED_VOLUNTEER_PASSWORD)
    vol_headers = {"Authorization": f"Bearer {vol_token}"}
    assert client.get("/api/volunteer/dashboard", headers=vol_headers).status_code == 200
    # Volunteer cannot access admin endpoints
    assert client.get("/api/admin/dashboard", headers=vol_headers).status_code == 403
    assert client.get("/api/admin/volunteers", headers=vol_headers).status_code == 403

    # Admin login
    adm_token = _login(client, cfg.SEED_ADMIN_USERNAME, cfg.SEED_ADMIN_PASSWORD)
    adm_headers = {"Authorization": f"Bearer {adm_token}"}
    assert client.get("/api/admin/dashboard", headers=adm_headers).status_code == 200

    # Logout revokes token
    assert client.post("/api/auth/logout", headers=vol_headers).status_code == 200
    assert client.get("/api/volunteer/dashboard", headers=vol_headers).status_code == 401


def test_inactive_volunteer_cannot_login(client: TestClient):
    cfg = get_settings()
    adm_token = _login(client, cfg.SEED_ADMIN_USERNAME, cfg.SEED_ADMIN_PASSWORD)
    adm_headers = {"Authorization": f"Bearer {adm_token}"}

    create_res = client.post(
        "/api/admin/volunteers",
        headers=adm_headers,
        json={
            "name": "Inactive Test Volunteer",
            "email": "inactive.test@pushkaralusahayak.org",
            "username": "inactivetest",
            "password": "TestPassword123",
            "assigned_location": "Test Gate",
            "is_active": False,
        },
    )
    assert create_res.status_code == 200, create_res.text
    vol_id = create_res.json()["volunteer"]["user_id"]

    login_res = client.post(
        "/api/auth/login",
        json={"identifier": "inactivetest", "password": "TestPassword123"},
    )
    assert login_res.status_code == 403

    # Cleanup
    assert client.delete(f"/api/admin/volunteers/{vol_id}", headers=adm_headers).status_code == 200


@pytest.mark.parametrize(
    "query,expected_lang",
    [
        ("గోదావరి స్నాన ఘాట్ ఎక్కడ ఉంది?", "te"),
        ("குடிநீர் வசதி எங்கே உள்ளது?", "ta"),
        ("चिकित्सा शिविर कहाँ है?", "hi"),
        ("Where is the nearest medical camp?", "en"),
    ],
)
def test_four_language_auto_detection_and_assistant(client: TestClient, query: str, expected_lang: str):
    cfg = get_settings()
    vol_token = _login(client, cfg.SEED_VOLUNTEER_USERNAME, cfg.SEED_VOLUNTEER_PASSWORD)
    headers = {"Authorization": f"Bearer {vol_token}"}

    res = client.post("/api/assistant/text", headers=headers, json={"query": query})
    assert res.status_code == 200, res.text
    data = res.json()
    assert data["detected_language"] == expected_lang
    assert data["original_transcription"] == query
    assert data["english_transcription"]
    assert data["ai_response_native"]
    assert data["ai_response_english"]
    assert data["conversation_id"]
    assert data["audio_url"]

    # Replay check: cached audio file is served directly without regenerating
    audio_res = client.get(data["audio_url"])
    assert audio_res.status_code == 200
    assert len(audio_res.content) > 0


def test_unverified_query_flags_needs_human_without_helpdesk(client: TestClient):
    cfg = get_settings()
    vol_token = _login(client, cfg.SEED_VOLUNTEER_USERNAME, cfg.SEED_VOLUNTEER_PASSWORD)
    vol_headers = {"Authorization": f"Bearer {vol_token}"}

    # Ask about VIP muhurtam timing (only unverified/sample exists -> must flag needs_human)
    res = client.post(
        "/api/assistant/text",
        headers=vol_headers,
        json={"query": "What is the exact VIP bathing muhurtam slot at sector 9?"},
    )
    assert res.status_code == 200, res.text
    body = res.json()
    assert body["status"] == "needs_human"
    assert body["needs_human"] is True
    assert body.get("ticket") is None
    assert "human" in body["ai_response_english"].lower()

    # Empty query must fail cleanly with 400
    empty_res = client.post("/api/assistant/text", headers=vol_headers, json={"query": "   "})
    assert empty_res.status_code == 400

    # Helpdesk routes must no longer exist
    assert client.get("/api/volunteer/helpdesk", headers=vol_headers).status_code == 404


def test_knowledge_base_crud_and_reports(client: TestClient):
    cfg = get_settings()
    adm_token = _login(client, cfg.SEED_ADMIN_USERNAME, cfg.SEED_ADMIN_PASSWORD)
    adm_headers = {"Authorization": f"Bearer {adm_token}"}

    kb_res = client.post(
        "/api/admin/knowledge-base",
        headers=adm_headers,
        json={
            "title": "Test Drinking Water Kiosk #99",
            "category": "Drinking Water Facilities",
            "description": "Filtered water kiosk near test sector.",
            "location": "Test Sector",
            "verification_status": "verified",
            "keywords": ["water", "kiosk"],
        },
    )
    assert kb_res.status_code == 200
    entry_id = kb_res.json()["entry"]["entry_id"]

    upd_res = client.put(
        f"/api/admin/knowledge-base/{entry_id}",
        headers=adm_headers,
        json={"timings": "24x7"},
    )
    assert upd_res.status_code == 200
    assert upd_res.json()["entry"]["timings"] == "24x7"

    rep_res = client.get("/api/admin/reports", headers=adm_headers)
    assert rep_res.status_code == 200
    assert "summary" in rep_res.json()

    del_res = client.delete(f"/api/admin/knowledge-base/{entry_id}", headers=adm_headers)
    assert del_res.status_code == 200


def test_emergency_section_admin_crud_and_volunteer_sync(client: TestClient):
    cfg = get_settings()
    adm_token = _login(client, cfg.SEED_ADMIN_USERNAME, cfg.SEED_ADMIN_PASSWORD)
    vol_token = _login(client, cfg.SEED_VOLUNTEER_USERNAME, cfg.SEED_VOLUNTEER_PASSWORD)
    adm_headers = {"Authorization": f"Bearer {adm_token}"}
    vol_headers = {"Authorization": f"Bearer {vol_token}"}

    # Both dashboards load emergency services
    assert client.get("/api/admin/emergency", headers=adm_headers).status_code == 200
    assert client.get("/api/emergency", headers=vol_headers).status_code == 200
    assert client.get("/api/public/emergency").status_code == 200

    # Volunteer cannot mutate emergency records
    assert (
        client.post(
            "/api/admin/emergency",
            headers=vol_headers,
            json={"title": "Unauthorized", "service_type": "Hospitals", "contact_number": "100"},
        ).status_code
        == 403
    )

    # Admin creates new emergency service
    create_res = client.post(
        "/api/admin/emergency",
        headers=adm_headers,
        json={
            "title": "Kotilingala Mobile Ambulance Unit",
            "service_type": "Ambulance Services",
            "contact_number": "108",
            "description": "Mobile trauma ambulance near Kotilingala Ghat gate.",
            "location": "Kotilingala Ghat Gate",
            "timings": "24x7",
            "verification_status": "verified",
            "is_sample": False,
        },
    )
    assert create_res.status_code == 200, create_res.text
    emg_id = create_res.json()["entry"]["emergency_id"]

    # Volunteer immediately sees newly added emergency entry
    vol_list = client.get("/api/emergency", headers=vol_headers).json()["entries"]
    assert any(e["emergency_id"] == emg_id for e in vol_list)

    # Admin updates it and volunteer sees update
    upd_res = client.put(
        f"/api/admin/emergency/{emg_id}",
        headers=adm_headers,
        json={"location": "Kotilingala Ghat North Gate"},
    )
    assert upd_res.status_code == 200
    assert upd_res.json()["entry"]["location"] == "Kotilingala Ghat North Gate"

    # Admin deletes test record
    assert client.delete(f"/api/admin/emergency/{emg_id}", headers=adm_headers).status_code == 200


def test_admin_overview_stats_without_helpdesk(client: TestClient):
    cfg = get_settings()
    adm_token = _login(client, cfg.SEED_ADMIN_USERNAME, cfg.SEED_ADMIN_PASSWORD)
    adm_headers = {"Authorization": f"Bearer {adm_token}"}

    dash = client.get("/api/admin/dashboard", headers=adm_headers)
    assert dash.status_code == 200
    body = dash.json()
    assert "pending_tickets" not in body["stats"]
    assert "recent_tickets" not in body
    assert "verified_kb_entries" in body["stats"]
    assert client.get("/api/admin/helpdesk", headers=adm_headers).status_code == 404


def test_broadcast_validation_persistence_and_websocket_delivery(client: TestClient):
    cfg = get_settings()
    adm_token = _login(client, cfg.SEED_ADMIN_USERNAME, cfg.SEED_ADMIN_PASSWORD)
    vol_token = _login(client, cfg.SEED_VOLUNTEER_USERNAME, cfg.SEED_VOLUNTEER_PASSWORD)
    adm_headers = {"Authorization": f"Bearer {adm_token}"}
    vol_headers = {"Authorization": f"Bearer {vol_token}"}

    # Volunteer cannot send broadcast
    assert (
        client.post(
            "/api/admin/announcements",
            headers=vol_headers,
            json={"title": "Test", "message": "Volunteer attempt"},
        ).status_code
        == 403
    )

    # Empty/whitespace broadcast must be rejected
    assert (
        client.post(
            "/api/admin/announcements",
            headers=adm_headers,
            json={"title": "   ", "message": "   "},
        ).status_code
        == 400
    )

    # Connect volunteer WebSocket and send broadcast as Admin
    with client.websocket_connect(f"/ws/notifications?token={vol_token}") as ws:
        conn_msg = ws.receive_json()
        assert conn_msg["event"] == "connected"

        res = client.post(
            "/api/admin/announcements",
            headers=adm_headers,
            json={
                "title": "Medical Camp Alert",
                "message": "Extra ORS packets stocked at Pushkar Ghat Sector A.",
            },
        )
        assert res.status_code == 200, res.text
        ann_id = res.json()["announcement"]["announcement_id"]

        events = [ws.receive_json(), ws.receive_json()]
        event_names = {e["event"] for e in events}
        assert "notification_received" in event_names
        assert "announcement_received" in event_names

    # Volunteer sees broadcast via API without re-login
    anns = client.get("/api/announcements", headers=vol_headers).json()["announcements"]
    assert any(a["announcement_id"] == ann_id for a in anns)


@pytest.mark.parametrize(
    "query,expected_lang,expected_en_keyword",
    [
        ("గోదావరి స్నాన ఘాట్ ఎక్కడ ఉంది?", "te", "ghat"),
        ("மருத்துவ முகாம் எங்கே உள்ளது?", "ta", "medical"),
        ("भोजन केंद्र कहाँ है?", "hi", "food|dining|meal"),
    ],
)
def test_prompt_exact_multilingual_translations(
    client: TestClient, query: str, expected_lang: str, expected_en_keyword: str
):
    cfg = get_settings()
    vol_token = _login(client, cfg.SEED_VOLUNTEER_USERNAME, cfg.SEED_VOLUNTEER_PASSWORD)
    headers = {"Authorization": f"Bearer {vol_token}"}

    res = client.post("/api/assistant/text", headers=headers, json={"query": query})
    assert res.status_code == 200, res.text
    data = res.json()
    assert data["detected_language"] == expected_lang
    assert any(k in data["english_transcription"].lower() for k in expected_en_keyword.split("|"))
    assert data["english_transcription"] != query
    assert data["ai_response_native"]
    assert data["ai_response_native"] != data["ai_response_english"]


@pytest.mark.parametrize(
    "short_english",
    ["ghat", "ghat timings", "parking", "medical camp", "drinking water", "bus stop", "help"],
)
def test_short_english_queries_not_misclassified_as_tl(client: TestClient, short_english: str):
    cfg = get_settings()
    vol_token = _login(client, cfg.SEED_VOLUNTEER_USERNAME, cfg.SEED_VOLUNTEER_PASSWORD)
    headers = {"Authorization": f"Bearer {vol_token}"}

    res = client.post("/api/assistant/text", headers=headers, json={"query": short_english})
    assert res.status_code == 200, res.text
    body = res.json()
    assert body["detected_language"] == "en"
    assert body.get("ask_repeat") is False


def test_odia_script_rejected_as_unsupported(client: TestClient):
    cfg = get_settings()
    vol_token = _login(client, cfg.SEED_VOLUNTEER_USERNAME, cfg.SEED_VOLUNTEER_PASSWORD)
    headers = {"Authorization": f"Bearer {vol_token}"}

    res = client.post("/api/assistant/text", headers=headers, json={"query": "ସ୍ନାନ ଘାଟ କେଉଁଠି ଅଛି?"})
    assert res.status_code == 200, res.text
    body = res.json()
    assert body.get("ask_repeat") is True
    assert body.get("status") == "uncertain_input"
    assert body.get("detected_language") is None

