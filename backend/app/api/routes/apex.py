from __future__ import annotations

import base64
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from pydantic import BaseModel, Field

from app.api.deps import get_current_user
from app.core.logging import get_logger
from app.models.user import User
from app.services.ai.apex_vision import get_apex_vision_service
from app.services.ai.ocr import _clean_base64_data_url
from app.services.inspection_summary import build_inspection_summary
from app.services.safety import validate_industrial_safety

router = APIRouter(tags=["apex"])
logger = get_logger("api.apex")

MAX_IMAGE_BYTES = 10 * 1024 * 1024  # 10 MB


class ApexInspectRequest(BaseModel):
    image_data: str = Field(..., min_length=50, description="Base64 data URL or raw base64 image")
    query: str = Field("", max_length=2000)
    machine_id: Optional[UUID] = None


@router.get("/apex/status", response_model=dict)
async def get_apex_status() -> dict:
    """
    Lightweight availability probe for the local fine-tuned APEX model.
    Never loads weights or blocks startup; safe to call when APEX is missing or disabled.
    """
    svc = get_apex_vision_service()
    return {"success": True, "data": svc.get_status()}


@router.post("/apex/inspect", response_model=dict)
async def inspect_with_apex(
    request: ApexInspectRequest,
    current_user: User = Depends(get_current_user),
) -> dict:
    """Run direct image+text inspection through the fine-tuned APEX checkpoint with deterministic safety checks."""
    try:
        mime_type, _data_url, raw_bytes = _clean_base64_data_url(request.image_data)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid base64 image payload.")

    if len(raw_bytes) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="Image exceeds 10 MB limit.")

    if mime_type == "image/svg+xml":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="SVG images are not supported by APEX vision inspection. Upload JPEG, PNG, or WebP.",
        )

    svc = get_apex_vision_service()
    result = await svc.analyze_image(raw_bytes, user_query=request.query)
    if result.get("timed_out"):
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail=result.get("summary") or "APEX visual inspection timed out.",
        )
    if not result.get("available"):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=result.get("unavailable_reason") or result.get("summary") or "APEX visual model is unavailable.",
        )

    safety = validate_industrial_safety(
        query=request.query,
        response={"summary": result.get("visual_observation") or result.get("summary") or ""},
        has_image=True,
    )
    result["safety_validation"] = safety.to_dict()
    result["inspection_summary"] = build_inspection_summary(
        query=request.query,
        response={"answer_type": "insufficient_information", "summary": result.get("summary", ""), "citations": []},
        visual_analysis={
            "available": True,
            "observed_in_image": result.get("visual_observation") or "",
            "manual_grounded": False,
            "inferred_or_uncertain": result.get("uncertainty_flags") or [],
            "requires_human_verification": True,
            "image_quality": result.get("image_quality", "unknown"),
            "quality_warnings": result.get("quality_warnings") or [],
            "error_code": result.get("error_code"),
            "machine_brand": result.get("machine_brand"),
            "model_used": result.get("model_used"),
            "device": result.get("device"),
            "latency_ms": result.get("latency_ms"),
        },
        safety_validation=result["safety_validation"],
        citations=[],
    )
    logger.info(
        "apex.inspect_completed",
        user_id=str(current_user.id),
        available=result.get("available"),
        latency_ms=result.get("latency_ms"),
        quality=result.get("image_quality"),
    )
    return {"success": True, "data": result}


@router.post("/apex/inspect-file", response_model=dict)
async def inspect_file_with_apex(
    file: UploadFile = File(...),
    query: str = Form(""),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Multipart image upload endpoint for direct APEX multimodal inspection (web/mobile friendly)."""
    content_type = (file.content_type or "").lower()
    if content_type and not content_type.startswith("image/"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file must be an image.")

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Empty image upload.")
    if len(raw_bytes) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="Image exceeds 10 MB limit.")

    svc = get_apex_vision_service()
    result = await svc.analyze_image(raw_bytes, user_query=query)
    if result.get("timed_out"):
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail=result.get("summary") or "APEX visual inspection timed out.",
        )
    if not result.get("available"):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=result.get("unavailable_reason") or result.get("summary") or "APEX visual model is unavailable.",
        )

    safety = validate_industrial_safety(
        query=query,
        response={"summary": result.get("visual_observation") or result.get("summary") or ""},
        has_image=True,
    )
    result["safety_validation"] = safety.to_dict()
    result["inspection_summary"] = build_inspection_summary(
        query=query,
        response={"answer_type": "insufficient_information", "summary": result.get("summary", ""), "citations": []},
        visual_analysis={
            "available": True,
            "observed_in_image": result.get("visual_observation") or "",
            "manual_grounded": False,
            "inferred_or_uncertain": result.get("uncertainty_flags") or [],
            "requires_human_verification": True,
            "image_quality": result.get("image_quality", "unknown"),
            "quality_warnings": result.get("quality_warnings") or [],
            "error_code": result.get("error_code"),
            "machine_brand": result.get("machine_brand"),
            "model_used": result.get("model_used"),
            "device": result.get("device"),
            "latency_ms": result.get("latency_ms"),
        },
        safety_validation=result["safety_validation"],
        citations=[],
    )
    return {"success": True, "data": result}
