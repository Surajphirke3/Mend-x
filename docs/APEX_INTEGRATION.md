# MEND-X / APEX — Integration, Deployment & Testing Guide

## 1. Fine-Tuned APEX Checkpoint Location

The verified fine-tuned checkpoint (`MENDX_stable_finetuned`, fine-tuned from `HuggingFaceTB/SmolVLM2-500M-Video-Instruct`, 507,482,304 parameters) is organized at:

```text
models/APEX/MENDX_stable_finetuned/
├── chat_template.jinja
├── config.json
├── generation_config.json
├── model.safetensors          # ~2.03 GB (FP32 weights; excluded from Git via .gitignore)
├── processor_config.json
├── tokenizer.json
└── tokenizer_config.json
```

Large weight directories (`models/APEX/`, `MENDX_stable_finetuned/`, `*.safetensors`, `*.gguf`, `*.litertlm`, `*.tflite`, `*.onnx`) are excluded in `.gitignore` so weights are never accidentally committed.

---

## 2. Configuration (`.env`)

Model paths and execution parameters are configurable via environment variables (see `.env.example` and `backend/app/core/config.py`):

```dotenv
APEX_ENABLED=true
APEX_MODEL_PATH=./models/APEX/MENDX_stable_finetuned
APEX_DEVICE=auto               # auto | cuda | cpu
APEX_MAX_IMAGE_EDGE=512        # resized max image edge for fast & bounded VRAM inference
APEX_MAX_NEW_TOKENS=160
APEX_INFERENCE_TIMEOUT_S=60
APEX_PRELOAD=false             # lazy-loads on first image request so startup stays fast
```

---

## 3. Running Backend With and Without APEX

### With APEX Enabled (default when checkpoint & PyTorch are installed)
```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```
- `GET /api/v1/apex/status` reports `status: "standby"` until the first image arrives, then `"ready"` once lazy-loaded (FP16 on CUDA ~1.0–1.4 GB VRAM, FP32 on CPU).
- `POST /api/v1/apex/inspect` and `POST /api/v1/apex/inspect-file` run direct multimodal inspection + deterministic safety validation.
- `POST /api/v1/query` and `POST /api/v1/conversations/{id}/messages` run APEX visual inspection first when `image_data` is attached, then combine extracted cues with the existing OEM manual RAG pipeline (hybrid search, reranking, disambiguation, evidence gating, and citations).

### Without APEX (Disabled or Checkpoint Absent)
Set `APEX_ENABLED=false` (or omit `models/APEX/MENDX_stable_finetuned/`):
- The FastAPI backend, PostgreSQL/ChromaDB RAG, manual upload/ingestion, semantic search, authentication, and web/mobile apps start and operate normally.
- `GET /api/v1/apex/status` returns `status: "disabled"` or `"unavailable"` with an explicit `reason`.
- Web and mobile UIs display a non-blocking banner indicating AI image analysis is unavailable while text-based manual search and diagnostics stay active. No fake diagnostic results are ever returned.

---

## 4. Running Website & Mobile App

### Website (`frontend/`)
```powershell
npm run dev --prefix frontend
# Open http://localhost:3000
```
- Uploaded/captured photos are resized client-side (max 1024px JPEG @ 0.84) before transmission.
- Diagnostic responses clearly separate **APEX Visual Observation**, **OEM Manual Citations**, **Uncertainty / Image Quality warnings**, and **Deterministic LOTO Safety Notices**.

### Mobile App (`mobile/`)
```powershell
npm run start --prefix mobile
```
- **Online mode (active now in Expo Go & native builds):** Captures camera or gallery photos via `expo-image-picker` (hardware-aware JPEG compression), sends them to `/api/v1/conversations/{id}/messages`, and renders APEX visual observations alongside LOTO safety banners, citations, and disambiguation prompts.
- **One-time offline model download:** Managed by `mobile/src/lib/apex-model-manager.ts` (`expo-file-system` resumable download + free-storage check + integrity check + retry/remove controls in Settings), configured via `EXPO_PUBLIC_APEX_OFFLINE_MANIFEST_URL`.

---

## 5. Offline Android Deployment & Lower-End Device Strategy

- **Recommended Mobile Format:** `GGUF` (`Q4_K_M` text ~260 MB + `mmproj` F16/Q8 vision ~105–185 MB; total ~365–445 MB) via `llama.cpp` + `llama.rn` inside an **Expo Dev Client / Prebuild** (custom C++ native runtimes cannot run inside Expo Go).
- **Conversion Script (preserves exact fine-tuned weights):**
  ```powershell
  python backend/scripts/export_apex_gguf.py --llama-cpp-dir C:\path\to\llama.cpp --out-dir models\APEX\mobile-gguf --quant Q4_K_M
  ```
- **Lower-End Device Behaviour (`mobile/src/lib/device-capabilities.ts`):**
  - Checks runtime environment (Expo Go vs native build), Android API level, and free disk space (`>= 1200 MB` required before downloading).
  - Avoids unstable GPU delegates on older/lower-end Android devices (`preferGpuDelegate: false`), uses tighter photo compression (`quality: 0.65`, max edge `640px`), and automatically falls back to the **online APEX backend** whenever native runtime or device resources are insufficient.

---

## 6. Verification & Test Commands

```powershell
# 1. Verify actual fine-tuned APEX checkpoint loading & real image+text inference
backend\.venv\Scripts\python.exe backend\scripts\verify_apex.py

# 2. Run backend APEX, RAG, and security unit tests
cd backend
.\.venv\Scripts\python.exe -m pytest tests/test_apex_integration.py tests/test_rag_pipeline.py tests/test_ai_factory.py tests/test_evidence_validator.py tests/test_disambiguator.py tests/test_security.py tests/test_security_hardening.py -v

# 3. Frontend TypeScript check & production build
npm run lint --prefix frontend
npm run build --prefix frontend

# 4. Mobile TypeScript check
cd mobile
npx tsc --noEmit
```
