Post job cleanup.
(node:3115) [DEP0040] DeprecationWarning: The `punycode` module is deprecated. Please use a userland alternative instead.
(Use `node --trace-deprecation ...` to show where the warning was created)
Error: Cache folder path is retrieved for pip but doesn't exist on disk: /home/runner/.cache/pip. This likely indicates that there are no dependencies to cache. Consider removing the cache step if it is not needed.# MEND-X / APEX — Production Deployment & Smoke-Test Checklist

## 1. Hosting & Resource Requirements

| Deployment Mode | Minimum Spec | Recommended Spec | Notes |
| :--- | :--- | :--- | :--- |
| **Config A: Backend WITH APEX (GPU)** | 4 GB VRAM GPU, 4 GB RAM, 8 GB disk | 8–16 GB VRAM (T4/L4), 8 GB RAM, 15 GB disk | Mount `models/APEX/MENDX_stable_finetuned` read-only; `--workers 1`; FP16 load ~6–7s, ~1.3 GB peak VRAM, ~4.8s inference (512px) |
| **Config A: Backend WITH APEX (CPU-only)** | 4 vCPU, 6 GB RAM, 8 GB disk | 8 vCPU, 8+ GB RAM, 15 GB disk | Functional (`float32`, 384px cap), significantly slower than GPU; keep `APEX_INFERENCE_TIMEOUT_S=90` |
| **Config B: Backend WITHOUT APEX** | 1 vCPU, 1 GB RAM, 2 GB disk | 2 vCPU, 2 GB RAM, 5 GB disk | Build with `INSTALL_APEX=false` and set `APEX_ENABLED=false`; full RAG, manuals, search, auth work normally |
| **Database** | PostgreSQL 16 + `pgvector` extension | Managed PostgreSQL 16 (`pgvector`) | Run `alembic upgrade head` (`001` → `002`) before starting API |
| **Redis** | Optional (256 MB) | Managed Redis 7 | Used for JWT revocation blacklist; gracefully bypassed if unavailable |
| **Frontend (Next.js 16)** | 512 MB RAM (Vercel or Docker) | Vercel / 1 GB Node 20 container | Pass `INTERNAL_API_URL=https://<your-backend>` at **build time** (and runtime) |

---

## 2. Database Migration (Fresh or Existing Production DB)

Never edit `001_initial_schema.py`. Run forward-only migrations (`001` → `002_add_procedure_list_chunk_type`):

```bash
cd backend
alembic upgrade head
# Optional initial seed (admin/tech accounts + sample machines):
python scripts/seed_db.py
```

---

## 3. Required Production Environment Variables

### Backend (`.env` / Host Secret Manager)
- `ENVIRONMENT=production`
- `JWT_SECRET_KEY=<32+ random hex chars>` *(required — do not leave default dev secret)*
- `DATABASE_URL=postgresql+asyncpg://user:pass@host:5432/mechind` *(or individual `POSTGRES_*` vars)*
- `REDIS_URL=redis://...`
- `CORS_ORIGINS=["https://<your-web-domain>"]`
- `APEX_ENABLED=true` *(or `false` for Config B)*
- `APEX_MODEL_PATH=/app/models/APEX/MENDX_stable_finetuned` *(mounted persistent volume)*
- `APEX_PRELOAD=false` *(lazy-load on first image so container healthchecks pass fast)*
- `LLM_PROVIDER=groq` + `GROQ_API_KEY=...` *(or `ollama` / `gemini` for text RAG synthesis)*
- `EMBEDDING_PROVIDER=gemini` + `GEMINI_API_KEY=...` *(or `EMBEDDING_PROVIDER=local`)*

### Frontend (Vercel / Docker Build Args + Runtime)
- `INTERNAL_API_URL=https://<your-backend-domain>` *(required at build time for `/api/v1/*` rewrites)*
- `NEXT_PUBLIC_API_URL=` *(leave empty to use same-origin Next.js proxy, OR set `https://<your-backend-domain>` for direct CORS calls)*

### Mobile (`mobile/` EAS Build)
Set your deployed HTTPS backend URL in EAS before building (never localhost or LAN IP):
```bash
cd mobile
npx eas login
npx eas env:create --name EXPO_PUBLIC_API_URL --value https://<your-backend-domain> --environment preview --visibility plaintext
npx eas env:create --name EXPO_PUBLIC_API_URL --value https://<your-backend-domain> --environment production --visibility plaintext
npx eas build --platform android --profile preview      # Installable APK for physical device testing
npx eas build --platform android --profile production   # Play Store AAB
```

---

## 4. Automated + Manual Post-Deployment Smoke-Test Checklist

Run the automated verifier first:
```bash
python scripts/smoke_test_deployment.py \
  --api-url https://<your-backend-domain> \
  --web-url https://<your-web-domain> \
  --email tech@mechind.com \
  --password <PASSWORD> \
  --image frontend/public/industrial-hero.jpg
```

Verify all 14 deployment checks:
1. [ ] **Backend health:** `GET /api/v1/health` returns `200 OK` with expected `apex_status`.
2. [ ] **APEX model status:** `GET /api/v1/apex/status` reports `standby` or `ready` (Config A) / `disabled` (Config B).
3. [ ] **Website availability:** `/`, `/dashboard`, `/models/apex`, `/status`, `/search`, `/upload` all return `200 OK`.
4. [ ] **Login & authentication:** Sign in on `/login`, verify JWT persistence and `/api/v1/auth/me`.
5. [ ] **Text-based interaction:** Ask a fault-code or symptom question in `/dashboard` and verify grounded response.
6. [ ] **Image upload:** Attach a real JPEG/PNG equipment photo in `/dashboard` and confirm client-side resize preview.
7. [ ] **Real APEX image analysis:** Submit photo and confirm APEX visual observation renders with device/latency metadata.
8. [ ] **Manual retrieval & citations:** Confirm OEM manual citations expand with manual name, page range, and excerpt.
9. [ ] **Inspection Summary rendering:** Expand the **Inspection Summary** card, verify no invented specs/severities, and test **Copy report**.
10. [ ] **LOTO safety output:** Query a 480V / high-voltage / hydraulic fault and confirm deterministic **LOTO Mandatory** banner appears.
11. [ ] **Mobile API connectivity:** Open preview APK on a physical Android phone, check **Settings → Active Gateway** shows HTTPS URL (no warning), and verify **Status** tab loads.
12. [ ] **Mobile camera & gallery:** Capture a real machine photo via camera and select one from gallery in chat; verify APEX observation + Inspection Summary + LOTO banner render cleanly.
13. [ ] **Backend unavailable handling:** Temporarily disable network (Airplane Mode) on phone/browser and confirm clean error message without crash or fake diagnostics.
14. [ ] **APEX-disabled operation:** Re-test with `APEX_ENABLED=false` (or `--expect-apex-disabled`) and confirm website, search, manuals, and text chat stay fully functional while APEX inspect returns `503` and UI displays honest unavailability notice.
