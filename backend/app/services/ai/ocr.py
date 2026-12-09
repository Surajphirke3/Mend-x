from __future__ import annotations

import base64
import json
import re
from typing import Any

from app.core.config import settings
from app.core.logging import get_logger
from app.services.ai.apex_vision import get_apex_vision_service

logger = get_logger("ai.ocr")

# Regex to identify industrial error codes (e.g. Alarm 102, F01043, F30899, F004, E101, ERR-02)
ERROR_CODE_REGEX = re.compile(
    r"\b(?:ALARM|FAULT|ERR|ERROR|CODE)?\s*([A-Z]{0,3}[-_]?\d{2,6}[A-Z]?)\b",
    re.IGNORECASE,
)

MACHINE_BRAND_KEYWORDS = [
    "siemens",
    "sinamics",
    "haas",
    "allen-bradley",
    "powerflex",
    "gsk",
    "parker",
    "dorner",
    "fanuc",
    "mitsubishi",
    "yaskawa",
    "abb",
    "kuka",
]


def _clean_base64_data_url(image_data: str) -> tuple[str, str, bytes]:
    """Parse a data URL or raw base64 string into (mime_type, data_url, raw_bytes)."""
    mime_type = "image/jpeg"
    b64_str = image_data
    if image_data.startswith("data:"):
        header, _, b64_str = image_data.partition(",")
        if ";" in header:
            mime_type = header.split(";")[0].replace("data:", "").strip()

    raw_bytes = base64.b64decode(b64_str)
    data_url = f"data:{mime_type};base64,{b64_str}" if not image_data.startswith("data:") else image_data
    return mime_type, data_url, raw_bytes


async def extract_visual_fault_data(
    image_data: str,
    user_query: str = "",
) -> dict[str, Any]:
    """
    Analyze an uploaded equipment photo or technical diagram.

    Strategy 1 (Primary): Local fine-tuned APEX multimodal checkpoint (SmolVLM2-500M · MENDX_stable_finetuned).
    Strategy 2 (Fallback): Google Gemini Vision (only when APEX is unavailable/disabled and GEMINI_API_KEY is configured).

    Never fabricates observations or fault codes when visual models are unavailable.
    """
    if not image_data or len(image_data) < 50:
        return {
            "available": False,
            "provider": "invalid_input",
            "error_code": None,
            "machine_brand": None,
            "extracted_text": "",
            "visual_observation": "",
            "summary": "No valid image data was provided.",
            "image_quality": "poor",
            "quality_warnings": ["Image payload is empty or too short."],
            "uncertainty_flags": ["Image payload is empty or too short."],
            "requires_human_verification": True,
        }

    try:
        mime_type, _data_url, raw_bytes = _clean_base64_data_url(image_data)
    except Exception as exc:
        logger.warning("ocr.invalid_base64", error=str(exc))
        return {
            "available": False,
            "provider": "invalid_input",
            "error_code": None,
            "machine_brand": None,
            "extracted_text": "",
            "visual_observation": "",
            "summary": "Could not decode uploaded image.",
            "image_quality": "poor",
            "quality_warnings": ["Invalid base64 image encoding."],
            "uncertainty_flags": ["Invalid image encoding."],
            "requires_human_verification": True,
        }

    # SVG fallback captures (e.g. browser simulator) cannot be decoded by PIL directly
    if mime_type == "image/svg+xml":
        return {
            "available": False,
            "provider": "unsupported_format",
            "error_code": None,
            "machine_brand": None,
            "extracted_text": "",
            "visual_observation": "",
            "summary": "SVG images are not supported for APEX vision inspection. Please upload or capture a JPEG/PNG photo.",
            "unavailable_reason": "Unsupported image format (SVG). Upload a real JPEG, PNG, or WebP photo.",
            "image_quality": "poor",
            "quality_warnings": ["SVG vector format is not supported by the vision encoder."],
            "uncertainty_flags": ["Please upload a real JPEG or PNG photograph."],
            "requires_human_verification": True,
        }

    # ── Strategy 1: Local Fine-Tuned APEX (SmolVLM2-500M) ─────────────
    apex_service = get_apex_vision_service()
    apex_status = apex_service.get_status()
    if apex_status["available"]:
        apex_res = await apex_service.analyze_image(raw_bytes, user_query=user_query)
        if apex_res.get("available"):
            logger.info(
                "ocr.apex_vision_success",
                device=apex_res.get("device"),
                latency_ms=apex_res.get("latency_ms"),
                from_cache=apex_res.get("from_cache"),
                quality=apex_res.get("image_quality"),
                error_code=apex_res.get("error_code"),
                brand=apex_res.get("machine_brand"),
            )
            return apex_res
        logger.warning("ocr.apex_vision_failed", reason=apex_res.get("unavailable_reason"))

    # ── Strategy 2: Optional Gemini Vision Fallback (if configured) ───
    result: dict[str, Any] = {
        "available": False,
        "provider": "unavailable",
        "model_used": None,
        "error_code": None,
        "machine_brand": None,
        "extracted_text": "",
        "visual_observation": "",
        "summary": "APEX visual inspection is currently unavailable on this server.",
        "unavailable_reason": apex_status.get("reason") or "APEX local model is not available.",
        "image_quality": "unknown",
        "quality_warnings": [],
        "uncertainty_flags": [
            apex_status.get("reason") or "Visual AI service is unavailable; inspect equipment manually."
        ],
        "requires_human_verification": True,
    }

    gemini_key = (settings.GEMINI_API_KEY or "").strip()
    if gemini_key and gemini_key not in ("placeholder", ""):
        try:
            import google.generativeai as genai

            genai.configure(api_key=gemini_key)
            model = genai.GenerativeModel(settings.GEMINI_GENERATION_MODEL or "gemini-2.5-flash")
            prompt = (
                "You are an industrial Optical Character Recognition (OCR) scanner for factory automation.\n"
                "Carefully inspect this image of an industrial machine, screen, alarm indicator, or nameplate.\n"
                "1. Extract the EXACT fault or error code only if clearly readable, otherwise null.\n"
                "2. Identify the machine manufacturer/brand only if clearly visible, otherwise null.\n"
                "3. Transcribe clearly readable text visible on the panel or display.\n"
                "4. Provide a brief 1-sentence factual observation without guessing hidden details.\n\n"
                "Return ONLY a JSON object:\n"
                '{"error_code": null, "machine_brand": null, "extracted_text": "", "summary": ""}'
            )

            image_part = {"mime_type": mime_type, "data": raw_bytes}
            res = await model.generate_content_async([prompt, image_part])
            raw_text = res.text or ""
            match = re.search(r"\{.*\}", raw_text, re.DOTALL)
            if match:
                parsed = json.loads(match.group(0))
                extracted = parsed.get("extracted_text") or ""
                summary = parsed.get("summary") or "Optical inspection complete."
                result.update(
                    {
                        "available": True,
                        "provider": "gemini_vision_fallback",
                        "model_used": settings.GEMINI_GENERATION_MODEL or "gemini-2.5-flash",
                        "error_code": parsed.get("error_code") or None,
                        "machine_brand": parsed.get("machine_brand") or None,
                        "extracted_text": extracted,
                        "visual_observation": summary,
                        "summary": summary,
                        "unavailable_reason": None,
                        "uncertainty_flags": [
                            "Processed with cloud vision fallback because local APEX checkpoint was unavailable."
                        ],
                    }
                )
                logger.info(
                    "ocr.gemini_vision_fallback_success",
                    error_code=result["error_code"],
                    brand=result["machine_brand"],
                )
        except Exception as exc:
            logger.warning("ocr.gemini_vision_failed", error=str(exc))

    # Post-processing regex extraction if fallback produced text without tagged code
    text = result["extracted_text"] or ""
    if result["available"] and not result["error_code"] and text:
        code_match = re.search(
            r"\b(?:ALARM|FAULT|ERR|ERROR|CODE)?\s*([A-Z]{0,2}[-_]?\d{2,6}[A-Z]?)\b",
            text,
            re.IGNORECASE,
        )
        if code_match:
            candidate = code_match.group(1).strip()
            digits_only = re.sub(r"\D", "", candidate)
            if digits_only and set(digits_only) != {"0"} and candidate not in ("2023", "2024", "2025", "2026"):
                result["error_code"] = candidate

    if result["available"] and not result["machine_brand"] and text:
        text_lower = text.lower()
        for kw in MACHINE_BRAND_KEYWORDS:
            if kw in text_lower:
                result["machine_brand"] = kw.upper()
                break

    return result
