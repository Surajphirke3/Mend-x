from __future__ import annotations

import asyncio
import hashlib
import io
import json
import os
import re
import threading
import time
from collections import OrderedDict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

from app.core.config import settings
from app.core.logging import get_logger

logger = get_logger("ai.apex_vision")

REQUIRED_CHECKPOINT_FILES = (
    "config.json",
    "model.safetensors",
    "processor_config.json",
    "tokenizer.json",
)

# Unified industrial error-code extractor (covers 2-6 digit alphanumeric codes like Alarm 102, F01043, F30899, E101, ERR-02)
_ERROR_CODE_RE = re.compile(
    r"\b(?:ALARM|FAULT|ERR|ERROR|CODE)\s*[:#-]?\s*([A-Z]{0,3}[-_]?\d{2,6}[A-Z]?)\b"
    r"|\b([EF]\d{3,5}|ALM[-_]?\d{2,5}|ERR[-_]?\d{2,5})\b",
    re.IGNORECASE,
)

_MACHINE_BRANDS = (
    "siemens",
    "sinamics",
    "haas",
    "allen-bradley",
    "powerflex",
    "fanuc",
    "kuka",
    "abb",
    "mitsubishi",
    "yaskawa",
    "gsk",
    "parker",
    "dorner",
    "omron",
    "schneider",
)

# Patterns that indicate degenerate generation loops (e.g. "000000000..." on unreadable blurry images)
_DEGENERATE_REPEAT_RE = re.compile(r"(.)\1{11,}")
_DEGENERATE_WORD_RE = re.compile(r"\b(\w+(?:\s+\w+){0,3})(?:\s+\1){3,}\b", re.IGNORECASE)


def _resolve_checkpoint_dir() -> Path:
    raw = (settings.APEX_MODEL_PATH or "").strip()
    candidate = Path(raw)
    repo_root = Path(__file__).resolve().parents[4]
    if not candidate.is_absolute():
        # Check relative to repo root first (e.g. ./models/APEX/MENDX_stable_finetuned), then cwd
        repo_candidate = (repo_root / candidate).resolve()
        if repo_candidate.exists():
            return repo_candidate
        cwd_candidate = candidate.resolve()
        if cwd_candidate.exists():
            return cwd_candidate
        candidate = repo_candidate
    if candidate.exists():
        return candidate
    # Secondary fallback: repo_root/MENDX_stable_finetuned if user kept original folder only
    fallback = repo_root / "MENDX_stable_finetuned"
    if fallback.exists():
        return fallback
    return candidate


def _inspect_image_quality(pil_image: Any) -> tuple[str, list[str], dict[str, Any]]:
    """
    Deterministic pre-inference image quality gate (resolution, sharpness, lighting).
    Uses PIL + numpy only so it stays fast and dependency-light.
    """
    import numpy as np

    w, h = pil_image.size
    warnings: list[str] = []

    if min(w, h) < 120:
        warnings.append(f"Image resolution is very low ({w}x{h}px); fine text or fault codes may be unreadable.")

    gray = np.asarray(pil_image.convert("L"), dtype=np.float32)
    mean_luma = float(gray.mean())
    if mean_luma < 18.0:
        warnings.append("Image is very dark; lighting may hide component details.")
    elif mean_luma > 242.0:
        warnings.append("Image is heavily overexposed; display text may be washed out.")

    # Discrete 3x3 Laplacian variance for blur detection
    if gray.shape[0] >= 8 and gray.shape[1] >= 8:
        lap = (
            -4.0 * gray[1:-1, 1:-1]
            + gray[:-2, 1:-1]
            + gray[2:, 1:-1]
            + gray[1:-1, :-2]
            + gray[1:-1, 2:]
        )
        lap_var = float(lap.var())
    else:
        lap_var = 0.0

    if lap_var < 25.0:
        warnings.append("Image appears blurry or out of focus; confirm any readings directly on the equipment.")

    if len(warnings) >= 2 or min(w, h) < 100 or lap_var < 12.0:
        quality = "poor"
    elif len(warnings) == 1:
        quality = "fair"
    else:
        quality = "good"

    metrics = {
        "width": w,
        "height": h,
        "mean_luma": round(mean_luma, 1),
        "sharpness_var": round(lap_var, 1),
    }
    return quality, warnings, metrics


def _sanitize_model_output(text: str) -> tuple[str, bool]:
    """Detect and clean degenerate repetition loops from small VLM generation."""
    cleaned = (text or "").strip()
    if not cleaned:
        return "", True

    is_degenerate = False
    if _DEGENERATE_REPEAT_RE.search(cleaned):
        is_degenerate = True
        cleaned = _DEGENERATE_REPEAT_RE.sub("", cleaned).strip()

    if _DEGENERATE_WORD_RE.search(cleaned):
        is_degenerate = True
        cleaned = _DEGENERATE_WORD_RE.sub(r"\1", cleaned).strip()

    # If stripping degeneracy leaves almost nothing useful
    if is_degenerate and len(cleaned) < 25:
        return (
            "The image does not contain enough readable detail to identify a specific fault code or specification reliably.",
            True,
        )
    return cleaned, is_degenerate


def _extract_error_code(text: str) -> str | None:
    if not text:
        return None
    for m in _ERROR_CODE_RE.finditer(text):
        candidate = (m.group(1) or m.group(2) or "").strip().upper()
        if not candidate:
            continue
        # Reject all-zero hallucinations (e.g. "0000") and calendar years
        digits_only = re.sub(r"\D", "", candidate)
        if not digits_only or set(digits_only) == {"0"}:
            continue
        if candidate in ("2023", "2024", "2025", "2026", "2027"):
            continue
        return candidate
    return None


def _extract_brand(text: str) -> str | None:
    if not text:
        return None
    lower = text.lower()
    for kw in _MACHINE_BRANDS:
        if kw in lower:
            return kw.upper()
    return None


class ApexVisionService:
    """
    Singleton service managing the fine-tuned APEX multimodal checkpoint
    (SmolVLM2-500M · MENDX_stable_finetuned).

    - Never blocks or crashes application startup if checkpoint or torch is missing.
    - Lazy-loads weights once into memory (thread-safe & asyncio-safe).
    - Runs inference on a dedicated worker thread with timeout protection.
    - Applies deterministic image-quality gating and degenerate-output sanitization.
    """

    def __init__(self) -> None:
        self._load_lock = threading.Lock()
        self._executor = ThreadPoolExecutor(max_workers=1, thread_name_prefix="apex-vision")
        self._model: Any = None
        self._processor: Any = None
        self._device: str = "unloaded"
        self._dtype_name: str = "unknown"
        self._loading: bool = False
        self._last_error: str | None = None
        self._load_time_s: float | None = None
        self._active_inferences: int = 0
        self._inference_count: int = 0
        self._total_inference_ms: int = 0
        self._cache: OrderedDict[str, dict[str, Any]] = OrderedDict()
        self._cache_max: int = 64

    def _check_runtime_packages(self) -> tuple[bool, str | None]:
        try:
            import torch  # noqa: F401
            import transformers  # noqa: F401
            from PIL import Image  # noqa: F401
            return True, None
        except Exception as exc:
            return False, f"ML runtime unavailable ({type(exc).__name__}: {exc})"

    def _check_checkpoint_files(self) -> tuple[bool, Path, list[str]]:
        ckpt_dir = _resolve_checkpoint_dir()
        if not ckpt_dir.exists():
            return False, ckpt_dir, list(REQUIRED_CHECKPOINT_FILES)
        missing = [f for f in REQUIRED_CHECKPOINT_FILES if not (ckpt_dir / f).exists()]
        return len(missing) == 0, ckpt_dir, missing

    def _read_config_meta(self, ckpt_dir: Path) -> dict[str, Any]:
        cfg_path = ckpt_dir / "config.json"
        if not cfg_path.exists():
            return {}
        try:
            with open(cfg_path, "r", encoding="utf-8") as f:
                cfg = json.load(f)
            return {
                "architecture": (cfg.get("architectures") or ["SmolVLMForConditionalGeneration"])[0],
                "model_type": cfg.get("model_type", "smolvlm"),
                "vision_image_size": cfg.get("vision_config", {}).get("image_size", 512),
                "max_position_embeddings": cfg.get("text_config", {}).get("max_position_embeddings", 8192),
            }
        except Exception:
            return {}

    def get_status(self) -> dict[str, Any]:
        """Fast (<1ms) status probe — never loads model weights."""
        enabled = bool(settings.APEX_ENABLED)
        ckpt_ok, ckpt_dir, missing = self._check_checkpoint_files()
        runtime_ok, runtime_err = self._check_runtime_packages()
        meta = self._read_config_meta(ckpt_dir) if ckpt_ok else {}

        available = enabled and ckpt_ok and runtime_ok
        if not enabled:
            status = "disabled"
        elif self._loading:
            status = "loading"
        elif self._model is not None:
            status = "ready"
        elif available:
            status = "standby"  # Checkpoint valid, will lazy-load on first image request
        else:
            status = "unavailable"

        reason = None
        if not enabled:
            reason = "APEX is disabled via APEX_ENABLED=false."
        elif not ckpt_ok:
            reason = f"APEX checkpoint missing required files ({', '.join(missing)}) at {ckpt_dir}."
        elif not runtime_ok:
            reason = runtime_err
        elif self._last_error:
            reason = self._last_error

        avg_ms = (
            round(self._total_inference_ms / self._inference_count)
            if self._inference_count > 0
            else None
        )

        return {
            "status": status,
            "available": available,
            "enabled": enabled,
            "loaded": self._model is not None,
            "loading": self._loading,
            "model_name": "APEX",
            "checkpoint_name": ckpt_dir.name,
            "checkpoint_found": ckpt_ok,
            "checkpoint_path": str(ckpt_dir),
            "missing_files": missing,
            "architecture": meta.get("architecture", "SmolVLMForConditionalGeneration"),
            "base_model": "HuggingFaceTB/SmolVLM2-500M-Video-Instruct",
            "parameters": "~507M",
            "device": self._device if self._model is not None else settings.APEX_DEVICE,
            "dtype": self._dtype_name if self._model is not None else "float16 (CUDA) / float32 (CPU)",
            "load_time_s": self._load_time_s,
            "active_inferences": self._active_inferences,
            "inference_count": self._inference_count,
            "avg_latency_ms": avg_ms,
            "cache_entries": len(self._cache),
            "reason": reason,
        }

    def _ensure_loaded_sync(self) -> tuple[Any, Any, str]:
        if self._model is not None and self._processor is not None:
            return self._model, self._processor, self._device

        with self._load_lock:
            if self._model is not None and self._processor is not None:
                return self._model, self._processor, self._device

            if not settings.APEX_ENABLED:
                raise RuntimeError("APEX local model is disabled (APEX_ENABLED=false).")

            ckpt_ok, ckpt_dir, missing = self._check_checkpoint_files()
            if not ckpt_ok:
                raise FileNotFoundError(
                    f"APEX checkpoint incomplete at {ckpt_dir}; missing: {', '.join(missing)}"
                )

            runtime_ok, runtime_err = self._check_runtime_packages()
            if not runtime_ok:
                raise RuntimeError(runtime_err or "PyTorch/Transformers runtime unavailable.")

            import torch
            from transformers import AutoModelForImageTextToText, AutoProcessor

            self._loading = True
            self._last_error = None
            t0 = time.perf_counter()
            try:
                requested = (settings.APEX_DEVICE or "auto").lower().strip()
                if requested == "cuda" and torch.cuda.is_available():
                    device = "cuda"
                elif requested == "cpu":
                    device = "cpu"
                else:
                    device = "cuda" if torch.cuda.is_available() else "cpu"

                # float16 on CUDA (~1 GB VRAM); float32 on CPU (avoids slow software bfloat16 emulation on x86)
                dtype = torch.float16 if device == "cuda" else torch.float32

                logger.info("apex.loading_checkpoint", path=str(ckpt_dir), device=device, dtype=str(dtype))
                processor = AutoProcessor.from_pretrained(str(ckpt_dir), local_files_only=True)
                try:
                    model = AutoModelForImageTextToText.from_pretrained(
                        str(ckpt_dir),
                        local_files_only=True,
                        dtype=dtype,
                    ).to(device)
                except RuntimeError as cuda_err:
                    if device == "cuda":
                        logger.warning("apex.cuda_load_failed_falling_back_to_cpu", error=str(cuda_err))
                        torch.cuda.empty_cache()
                        device = "cpu"
                        dtype = torch.float32
                        model = AutoModelForImageTextToText.from_pretrained(
                            str(ckpt_dir),
                            local_files_only=True,
                            dtype=dtype,
                        ).to(device)
                    else:
                        raise

                model.eval()
                self._processor = processor
                self._model = model
                self._device = device
                self._dtype_name = str(dtype).replace("torch.", "")
                self._load_time_s = round(time.perf_counter() - t0, 2)
                logger.info(
                    "apex.loaded",
                    device=device,
                    dtype=self._dtype_name,
                    load_time_s=self._load_time_s,
                )
                return self._model, self._processor, self._device
            except Exception as exc:
                self._last_error = str(exc)
                logger.error("apex.load_failed", error=str(exc))
                raise
            finally:
                self._loading = False

    def _run_inference_sync(self, image_bytes: bytes, user_query: str) -> dict[str, Any]:
        import torch
        from PIL import Image

        t0 = time.perf_counter()
        try:
            pil_image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        except Exception as exc:
            raise ValueError(f"Unsupported or corrupted image data: {exc}") from exc

        quality, quality_warnings, img_metrics = _inspect_image_quality(pil_image)

        model, processor, device = self._ensure_loaded_sync()

        # Resize image efficiently for vision encoder (keeps latency & VRAM predictable)
        max_edge = max(256, min(1024, int(settings.APEX_MAX_IMAGE_EDGE or 512)))
        if device == "cpu":
            max_edge = min(max_edge, 384)
        work_img = pil_image.copy()
        work_img.thumbnail((max_edge, max_edge))

        clean_q = (user_query or "").strip()
        if clean_q and clean_q.lower() not in (
            "analyze image",
            "analyze this image",
            "what is this",
            "diagnose",
            "check image",
            "analyze this attached equipment photo for fault symptoms and diagnostic recommendations.",
        ):
            prompt = (
                f"Inspect this industrial equipment image carefully. User question: {clean_q}\n"
                "Describe only what is clearly visible: components, readable text or fault codes, "
                "and any visible anomalies. Do not guess hidden specifications or unreadable numbers."
            )
        else:
            prompt = (
                "Inspect this industrial equipment image concisely: describe visible machinery or components, "
                "transcribe any clearly readable error codes, labels, or indicators, and note what cannot be "
                "confirmed from the image alone."
            )

        messages = [
            {
                "role": "user",
                "content": [
                    {"type": "image"},
                    {"type": "text", "text": prompt},
                ],
            }
        ]
        text_prompt = processor.apply_chat_template(messages, add_generation_prompt=True)
        inputs = processor(text=text_prompt, images=[work_img], return_tensors="pt")
        inputs = {k: v.to(device) if hasattr(v, "to") else v for k, v in inputs.items()}
        if device == "cuda":
            for k, v in inputs.items():
                if hasattr(v, "is_floating_point") and v.is_floating_point():
                    inputs[k] = v.to(dtype=torch.float16)

        max_tokens = max(48, min(256, int(settings.APEX_MAX_NEW_TOKENS or 160)))
        if device == "cpu":
            max_tokens = min(max_tokens, 96)

        with torch.inference_mode():
            generated_ids = model.generate(
                **inputs,
                max_new_tokens=max_tokens,
                do_sample=False,
                use_cache=True,
                repetition_penalty=1.18,
                no_repeat_ngram_size=4,
            )

        if device == "cuda":
            torch.cuda.synchronize()

        input_len = inputs["input_ids"].shape[1]
        new_tokens = generated_ids[:, input_len:]
        raw_output = processor.batch_decode(new_tokens, skip_special_tokens=True)[0].strip()
        latency_ms = int((time.perf_counter() - t0) * 1000)

        observation, was_degenerate = _sanitize_model_output(raw_output)

        uncertainty_flags: list[str] = list(quality_warnings)
        if was_degenerate:
            uncertainty_flags.append(
                "Model output showed repetition or low confidence; visual details could not be reliably extracted."
            )
        if quality == "poor":
            uncertainty_flags.append(
                "Low image quality prevented reliable fault-code extraction; retake a clear, well-lit close-up photo."
            )

        # Suppress error code extraction on poor-quality or degenerate outputs to prevent hallucinations
        error_code = None if (quality == "poor" or was_degenerate) else _extract_error_code(observation)
        machine_brand = None if was_degenerate else _extract_brand(observation)

        self._inference_count += 1
        self._total_inference_ms += latency_ms

        return {
            "available": True,
            "provider": "apex_local",
            "model_used": "APEX (MENDX_stable_finetuned · SmolVLM2-500M)",
            "device": device,
            "latency_ms": latency_ms,
            "from_cache": False,
            "error_code": error_code,
            "machine_brand": machine_brand,
            "extracted_text": observation,
            "visual_observation": observation,
            "summary": observation,
            "image_quality": quality,
            "image_metrics": img_metrics,
            "quality_warnings": quality_warnings,
            "uncertainty_flags": uncertainty_flags,
            "requires_human_verification": True,
            "was_degenerate": was_degenerate,
        }

    async def preload(self) -> dict[str, Any]:
        """Preload weights asynchronously if APEX is available."""
        status = self.get_status()
        if not status["available"]:
            return status
        loop = asyncio.get_running_loop()
        await loop.run_in_executor(self._executor, self._ensure_loaded_sync)
        return self.get_status()

    async def analyze_image(
        self,
        image_bytes: bytes,
        user_query: str = "",
        timeout_s: int | None = None,
    ) -> dict[str, Any]:
        """Run non-blocking APEX image+text analysis with caching and timeout handling."""
        status = self.get_status()
        if not status["available"]:
            return {
                "available": False,
                "provider": "unavailable",
                "model_used": None,
                "error_code": None,
                "machine_brand": None,
                "extracted_text": "",
                "visual_observation": "",
                "summary": "APEX visual inspection model is currently unavailable.",
                "unavailable_reason": status["reason"],
                "image_quality": "unknown",
                "quality_warnings": [],
                "uncertainty_flags": [status["reason"] or "APEX model is unavailable."],
                "requires_human_verification": True,
                "from_cache": False,
            }

        cache_key = hashlib.sha256(
            image_bytes + b"|" + (user_query or "").strip().lower().encode("utf-8")
        ).hexdigest()
        cached = self._cache.get(cache_key)
        if cached is not None:
            self._cache.move_to_end(cache_key)
            hit = dict(cached)
            hit["from_cache"] = True
            hit["latency_ms"] = 0
            return hit

        effective_timeout = timeout_s or max(15, int(settings.APEX_INFERENCE_TIMEOUT_S or 60))
        loop = asyncio.get_running_loop()
        self._active_inferences += 1
        try:
            result = await asyncio.wait_for(
                loop.run_in_executor(self._executor, self._run_inference_sync, image_bytes, user_query),
                timeout=effective_timeout,
            )
        except asyncio.TimeoutError:
            logger.warning("apex.inference_timeout", timeout_s=effective_timeout)
            return {
                "available": False,
                "timed_out": True,
                "provider": "apex_local",
                "model_used": "APEX (MENDX_stable_finetuned · SmolVLM2-500M)",
                "error_code": None,
                "machine_brand": None,
                "extracted_text": "",
                "visual_observation": "",
                "summary": f"APEX image analysis timed out after {effective_timeout}s. Please try a smaller image or retry.",
                "unavailable_reason": f"Inference timed out after {effective_timeout}s.",
                "image_quality": "unknown",
                "quality_warnings": [],
                "uncertainty_flags": ["Inference timed out before completing visual analysis."],
                "requires_human_verification": True,
                "from_cache": False,
            }
        except ValueError as exc:
            return {
                "available": True,
                "provider": "apex_local",
                "model_used": "APEX (MENDX_stable_finetuned · SmolVLM2-500M)",
                "error_code": None,
                "machine_brand": None,
                "extracted_text": "",
                "visual_observation": "",
                "summary": str(exc),
                "image_quality": "poor",
                "quality_warnings": [str(exc)],
                "uncertainty_flags": [str(exc)],
                "requires_human_verification": True,
                "from_cache": False,
            }
        except Exception as exc:
            self._last_error = str(exc)
            logger.error("apex.inference_failed", error=str(exc))
            return {
                "available": False,
                "provider": "apex_local",
                "model_used": None,
                "error_code": None,
                "machine_brand": None,
                "extracted_text": "",
                "visual_observation": "",
                "summary": "APEX visual inspection failed to process this image.",
                "unavailable_reason": "Local visual inference encountered an internal error.",
                "image_quality": "unknown",
                "quality_warnings": [],
                "uncertainty_flags": ["Visual inference failed; manual inspection required."],
                "requires_human_verification": True,
                "from_cache": False,
            }
        finally:
            self._active_inferences = max(0, self._active_inferences - 1)

        # Store safe result in bounded LRU cache
        self._cache[cache_key] = dict(result)
        if len(self._cache) > self._cache_max:
            self._cache.popitem(last=False)
        return result


_apex_service: ApexVisionService | None = None


def get_apex_vision_service() -> ApexVisionService:
    global _apex_service
    if _apex_service is None:
        _apex_service = ApexVisionService()
    return _apex_service
