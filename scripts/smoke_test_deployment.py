"""
Automated post-deployment smoke test for MEND-X / APEX.
Verifies live backend health, APEX status, website proxy & routes, authentication,
text RAG query, real image inspection, Inspection Summary, and LOTO safety outputs.

Usage:
    # Basic unauthenticated health + proxy check
    python scripts/smoke_test_deployment.py --api-url https://api.example.com --web-url https://app.example.com

    # Full authenticated + real APEX image inspection check
    python scripts/smoke_test_deployment.py \
        --api-url https://api.example.com \
        --web-url https://app.example.com \
        --email tech@mechind.com --password <PASSWORD> \
        --image frontend/public/industrial-hero.jpg

    # Verify APEX-disabled deployment
    python scripts/smoke_test_deployment.py --api-url https://api.example.com --expect-apex-disabled
"""
from __future__ import annotations

import argparse
import base64
import json
import sys
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


def http_json(url: str, method: str = "GET", body: dict | None = None, token: str | None = None, timeout: int = 90) -> tuple[int, dict]:
    headers = {"Accept": "application/json"}
    data = None
    if body is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(body).encode("utf-8")
    if token:
        headers["Authorization"] = f"Bearer {token}"

    req = Request(url, data=data, headers=headers, method=method)
    try:
        with urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            return resp.status, json.loads(raw) if raw else {}
    except HTTPError as err:
        raw = err.read().decode("utf-8", errors="replace")
        try:
            parsed = json.loads(raw)
        except Exception:
            parsed = {"raw": raw[:300]}
        return err.code, parsed


def http_status(url: str, timeout: int = 15) -> int:
    req = Request(url, method="GET")
    try:
        with urlopen(req, timeout=timeout) as resp:
            return resp.status
    except HTTPError as err:
        return err.code


def main() -> None:
    parser = argparse.ArgumentParser(description="MEND-X / APEX post-deployment smoke test")
    parser.add_argument("--api-url", required=True, help="Deployed backend base URL (e.g. https://api.domain.com)")
    parser.add_argument("--web-url", default="", help="Deployed website base URL (e.g. https://app.domain.com)")
    parser.add_argument("--email", default="", help="Optional login email for authenticated checks")
    parser.add_argument("--password", default="", help="Optional login password")
    parser.add_argument("--image", type=Path, default=None, help="Optional JPEG/PNG image for real APEX inspect check")
    parser.add_argument("--expect-apex-disabled", action="store_true", help="Assert APEX is cleanly disabled/unavailable")
    args = parser.parse_args()

    api = args.api_url.rstrip("/")
    web = args.web_url.rstrip("/")
    failures: list[str] = []

    def check(name: str, ok: bool, detail: str) -> None:
        tag = "PASS" if ok else "FAIL"
        print(f"[{tag}] {name}: {detail}")
        if not ok:
            failures.append(f"{name}: {detail}")

    # 1. Backend health
    try:
        code, data = http_json(f"{api}/api/v1/health", timeout=15)
        check("Backend /api/v1/health", code == 200 and data.get("status") == "ok", f"HTTP {code} {data}")
    except (URLError, Exception) as exc:
        check("Backend /api/v1/health", False, str(exc))
        print("\nBackend unreachable — stopping remaining API checks.")
        sys.exit(1)

    # 2. Backend readiness
    code, data = http_json(f"{api}/api/v1/health/ready", timeout=15)
    check("Backend /api/v1/health/ready", code == 200, f"HTTP {code} probes={data.get('probes', data)}")

    # 3. APEX status
    code, data = http_json(f"{api}/api/v1/apex/status", timeout=15)
    st = data.get("data", {})
    if args.expect_apex_disabled:
        check(
            "APEX Status (disabled mode)",
            code == 200 and st.get("available") is False,
            f"HTTP {code} status={st.get('status')} available={st.get('available')}",
        )
    else:
        check(
            "APEX Status",
            code == 200 and "status" in st,
            f"HTTP {code} status={st.get('status')} available={st.get('available')} ckpt={st.get('checkpoint_name')}",
        )

    # 4. Website routes & API proxy
    if web:
        for route in ("/", "/dashboard", "/models/apex", "/status", "/search", "/upload"):
            try:
                rc = http_status(f"{web}{route}", timeout=20)
                check(f"Website GET {route}", rc == 200, f"HTTP {rc}")
            except Exception as exc:
                check(f"Website GET {route}", False, str(exc))

        try:
            pcode, pdata = http_json(f"{web}/api/v1/apex/status", timeout=20)
            check("Website /api/v1/apex/status proxy", pcode == 200 and pdata.get("success") is True, f"HTTP {pcode}")
        except Exception as exc:
            check("Website /api/v1/apex/status proxy", False, str(exc))

    # 5. Authenticated checks (optional)
    token = None
    if args.email and args.password:
        lcode, ldata = http_json(
            f"{api}/api/v1/auth/login",
            method="POST",
            body={"email": args.email, "password": args.password},
            timeout=20,
        )
        token = ldata.get("access_token")
        check("Auth login", lcode == 200 and bool(token), f"HTTP {lcode}")

        if token:
            mcode, mdata = http_json(f"{api}/api/v1/machines", token=token, timeout=20)
            check("Machines list", mcode == 200, f"HTTP {mcode} count={len(mdata.get('data', {}).get('items', []))}")

            qcode, qdata = http_json(
                f"{api}/api/v1/query",
                method="POST",
                token=token,
                body={"query": "480V VFD overvoltage fault troubleshooting"},
                timeout=60,
            )
            qd = qdata.get("data", {})
            has_summary = isinstance(qd.get("inspection_summary"), dict)
            has_safety = isinstance(qd.get("safety_validation"), dict)
            check(
                "Text RAG query + Safety + Inspection Summary",
                qcode == 200 and has_summary and has_safety,
                f"HTTP {qcode} answer_type={qd.get('answer_type')} loto={qd.get('safety_validation', {}).get('loto_required')}",
            )

            if args.image and args.image.exists():
                b64 = "data:image/jpeg;base64," + base64.b64encode(args.image.read_bytes()).decode("ascii")
                icode, idata = http_json(
                    f"{api}/api/v1/apex/inspect",
                    method="POST",
                    token=token,
                    body={"image_data": b64, "query": "Inspect equipment condition and safety risks"},
                    timeout=90,
                )
                if args.expect_apex_disabled:
                    check("APEX Inspect (disabled returns 503)", icode == 503, f"HTTP {icode}")
                else:
                    id_data = idata.get("data", {})
                    ok = (
                        icode == 200
                        and id_data.get("available") is True
                        and bool(id_data.get("visual_observation"))
                        and isinstance(id_data.get("inspection_summary"), dict)
                        and isinstance(id_data.get("safety_validation"), dict)
                    )
                    check(
                        "Real APEX Image Inspect + Summary + Safety",
                        ok,
                        f"HTTP {icode} device={id_data.get('device')} ms={id_data.get('latency_ms')} quality={id_data.get('image_quality')}",
                    )

    print("\n=== SMOKE TEST SUMMARY ===")
    if failures:
        print(f"FAILED ({len(failures)} check(s)):")
        for f in failures:
            print(f"  - {f}")
        sys.exit(1)
    print("ALL CHECKS PASSED")


if __name__ == "__main__":
    main()
