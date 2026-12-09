"""Unit tests for APEX local multimodal integration, graceful degradation, and deterministic safety checks."""
from __future__ import annotations

from unittest.mock import AsyncMock, MagicMock, patch
from uuid import UUID

import pytest

from app.core.config import settings
from app.services.ai.apex_vision import (
    ApexVisionService,
    _extract_error_code,
    _inspect_image_quality,
    _sanitize_model_output,
)
from app.services.rag.pipeline import RAGPipeline
from app.services.safety import audit_step_citations, validate_industrial_safety


def _make_jpeg_bytes() -> bytes:
    """Minimal JPEG byte payload (works in CI without Pillow installed)."""
    return b"\xff\xd8\xff\xe0" + b"\x00" * 128 + b"\xff\xd9"


def test_apex_status_graceful_when_disabled(monkeypatch):
    monkeypatch.setattr(settings, "APEX_ENABLED", False)
    svc = ApexVisionService()
    st = svc.get_status()
    assert st["status"] == "disabled"
    assert st["available"] is False
    assert st["loaded"] is False


def test_apex_status_graceful_when_checkpoint_missing(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "APEX_ENABLED", True)
    monkeypatch.setattr(settings, "APEX_MODEL_PATH", str(tmp_path / "does_not_exist"))
    svc = ApexVisionService()
    with patch("app.services.ai.apex_vision._resolve_checkpoint_dir", return_value=tmp_path / "does_not_exist"):
        st = svc.get_status()
    assert st["status"] == "unavailable"
    assert st["available"] is False
    assert st["checkpoint_found"] is False
    assert "model.safetensors" in st["missing_files"]


@pytest.mark.asyncio
async def test_apex_analyze_image_degrades_gracefully_without_checkpoint(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "APEX_ENABLED", True)
    svc = ApexVisionService()
    with patch("app.services.ai.apex_vision._resolve_checkpoint_dir", return_value=tmp_path / "missing"):
        res = await svc.analyze_image(_make_jpeg_bytes(), user_query="Check fault")
    assert res["available"] is False
    assert res["requires_human_verification"] is True
    assert res["error_code"] is None
    assert "unavailable" in res["summary"].lower()


def test_sanitize_model_output_catches_zero_loop():
    cleaned, degen = _sanitize_model_output("The error code is 00000000000000000000000000000")
    assert degen is True
    assert "000000" not in cleaned


def test_extract_error_code_rejects_zeros_and_years():
    assert _extract_error_code("The error code is 0000") is None
    assert _extract_error_code("Copyright 2026 Siemens") is None
    assert _extract_error_code("Display shows Fault F01043 on SINAMICS") == "F01043"
    assert _extract_error_code("Haas Alarm 102 spindle thermal trip") == "102"


def test_image_quality_flags_tiny_blurry_image():
    try:
        from PIL import Image

        tiny = Image.new("RGB", (64, 64), color=(10, 10, 10))
    except ImportError:
        class _TinyFlatImage:
            size = (64, 64)

            def convert(self, _mode: str):
                return [[10] * 64 for _ in range(64)]

        tiny = _TinyFlatImage()

    quality, warnings, _metrics = _inspect_image_quality(tiny)
    assert quality == "poor"
    assert len(warnings) >= 2


def test_deterministic_loto_safety_validation():
    response = {
        "summary": "Check DC bus capacitor voltage inside 480V inverter cabinet.",
        "corrective_steps": [
            {"step_number": 1, "action": "Open electrical cabinet and measure DC bus terminals.", "warning": None, "citation_ids": ["1", "99"]}
        ],
    }
    audit_step_citations(response, {"1"})
    assert response["corrective_steps"][0]["citation_ids"] == ["1"]

    safety = validate_industrial_safety(
        query="480V VFD overvoltage fault",
        response=response,
        has_image=True,
    )
    assert safety.loto_required is True
    assert "high_voltage_electrical" in safety.hazards_detected
    assert safety.requires_human_verification is True
    assert response["corrective_steps"][0]["warning"] is not None
    assert "LOTO" in response["corrective_steps"][0]["warning"]


@pytest.mark.asyncio
async def test_rag_pipeline_image_only_when_apex_unavailable_returns_honest_refusal():
    pipeline = RAGPipeline.__new__(RAGPipeline)
    pipeline.db = AsyncMock()
    pipeline.classifier = MagicMock()
    pipeline.retriever = AsyncMock()
    pipeline.reranker = MagicMock()
    pipeline.disambiguator = MagicMock()
    pipeline.validator = MagicMock()
    pipeline.embedder = AsyncMock()
    pipeline.generator = AsyncMock()

    unavailable_ocr = {
        "available": False,
        "provider": "unavailable",
        "error_code": None,
        "machine_brand": None,
        "extracted_text": "",
        "visual_observation": "",
        "summary": "APEX visual inspection is currently unavailable on this server.",
        "unavailable_reason": "APEX checkpoint missing.",
        "requires_human_verification": True,
    }
    with patch("app.services.ai.ocr.extract_visual_fault_data", AsyncMock(return_value=unavailable_ocr)):
        res = await pipeline.query("Analyze image", image_data="data:image/jpeg;base64,AAAA" + "A" * 100)

    assert res["answer_type"] == "insufficient_information"
    assert res["visual_analysis"]["available"] is False
    assert res["safety_validation"]["requires_human_verification"] is True
    pipeline.generator.generate.assert_not_called()


def test_apex_status_endpoint_and_svg_rejection():
    import base64
    from fastapi.testclient import TestClient
    from app.api.deps import get_current_user
    from app.main import create_app

    app = create_app()
    fake_user = MagicMock(id=UUID("11111111-1111-1111-1111-111111111111"), role="technician", is_active=True)
    app.dependency_overrides[get_current_user] = lambda: fake_user
    client = TestClient(app)

    status_resp = client.get("/api/v1/apex/status")
    assert status_resp.status_code == 200
    body = status_resp.json()
    assert body["success"] is True
    assert body["data"]["model_name"] == "APEX"
    assert "available" in body["data"]

    svg_payload = "data:image/svg+xml;base64," + base64.b64encode(b"<svg xmlns='http://www.w3.org/2000/svg'></svg>" * 4).decode()
    svg_resp = client.post("/api/v1/apex/inspect", json={"image_data": svg_payload, "query": "check"})
    assert svg_resp.status_code == 400

    jpg_b64 = "data:image/jpeg;base64," + base64.b64encode(_make_jpeg_bytes()).decode()
    mock_result = {
        "available": True,
        "provider": "apex_local",
        "model_used": "APEX (MENDX_stable_finetuned · SmolVLM2-500M)",
        "device": "cuda",
        "latency_ms": 4200,
        "from_cache": False,
        "error_code": None,
        "machine_brand": None,
        "extracted_text": "Visible 480V inverter cabinet with warning label.",
        "visual_observation": "Visible 480V inverter cabinet with warning label.",
        "summary": "Visible 480V inverter cabinet with warning label.",
        "image_quality": "good",
        "quality_warnings": [],
        "uncertainty_flags": [],
        "requires_human_verification": True,
    }
    with patch("app.services.ai.apex_vision.ApexVisionService.analyze_image", AsyncMock(return_value=mock_result)):
        inspect_resp = client.post("/api/v1/apex/inspect", json={"image_data": jpg_b64, "query": "Check cabinet"})
    assert inspect_resp.status_code == 200
    data = inspect_resp.json()["data"]
    assert data["available"] is True
    assert data["safety_validation"]["loto_required"] is True
    assert data["safety_validation"]["requires_human_verification"] is True
    assert data["inspection_summary"]["human_verification_required"] is True
    assert data["inspection_summary"]["severity"]["level"] == "HIGH"
    assert "MEND-X / APEX INSPECTION SUMMARY" in data["inspection_summary"]["plain_text_report"]

    # Unavailable APEX returns 503 Service Unavailable (no fake diagnostics)
    with patch(
        "app.services.ai.apex_vision.ApexVisionService.analyze_image",
        AsyncMock(return_value={"available": False, "summary": "APEX disabled", "unavailable_reason": "APEX disabled"}),
    ):
        unavail_resp = client.post("/api/v1/apex/inspect", json={"image_data": jpg_b64, "query": "Check"})
    assert unavail_resp.status_code == 503

    # Timeout returns 504 Gateway Timeout
    with patch(
        "app.services.ai.apex_vision.ApexVisionService.analyze_image",
        AsyncMock(return_value={"available": False, "timed_out": True, "summary": "Inference timed out"}),
    ):
        timeout_resp = client.post("/api/v1/apex/inspect", json={"image_data": jpg_b64, "query": "Check"})
    assert timeout_resp.status_code == 504


def test_inspection_summary_never_fabricates_severity_or_citations():
    from app.services.inspection_summary import build_inspection_summary

    summary = build_inspection_summary(
        query="Blurry component photo",
        response={
            "answer_type": "insufficient_information",
            "summary": "Insufficient manual evidence.",
            "citations": [],
            "confidence_level": "LOW",
            "evidence_score": 0.12,
        },
        visual_analysis={
            "available": True,
            "observed_in_image": "Blurry dark metallic housing.",
            "manual_grounded": False,
            "inferred_or_uncertain": ["Image appears blurry."],
            "requires_human_verification": True,
            "image_quality": "poor",
            "quality_warnings": ["Low sharpness"],
        },
        safety_validation={"loto_required": False, "hazards_detected": [], "requires_human_verification": True},
        citations=[],
    )
    assert summary["status"] == "visual_only_unverified"
    assert summary["severity"]["level"] == "UNDETERMINED"
    assert summary["manual_references"] == []
    assert summary["human_verification_required"] is True
    assert summary["image_quality_and_limitations"]["quality"] == "poor"
    assert any("blurry" in lim.lower() for lim in summary["image_quality_and_limitations"]["limitations"])


