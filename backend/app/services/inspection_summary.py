from __future__ import annotations

from datetime import datetime, timezone
from typing import Any


def build_inspection_summary(
    *,
    query: str,
    response: dict[str, Any],
    machine_name: str = "",
    visual_analysis: dict[str, Any] | None = None,
    safety_validation: dict[str, Any] | None = None,
    citations: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """
    Deterministically compile an industrial inspection summary strictly from actual
    available evidence (APEX visual observation, RAG manual citations, deterministic
    LOTO/hazard checks, and image-quality metrics).

    Rules:
    - Never invent faults, measurements, severities, specifications, or citations.
    - Explicitly distinguish observed visual facts from suspected/manual-derived items.
    - Never allow generative text to override deterministic safety or human verification flags.
    """
    inspected_at = datetime.now(timezone.utc).isoformat()
    answer_type = str(response.get("answer_type") or "insufficient_information")
    cits = citations if citations is not None else (response.get("citations") or [])
    safety = safety_validation or response.get("safety_validation") or {}
    vis = visual_analysis if visual_analysis is not None else response.get("visual_analysis")

    manual_grounded = answer_type == "solution" and len(cits) > 0
    has_visual = bool(vis and vis.get("available") and (vis.get("observed_in_image") or "").strip())

    if answer_type == "disambiguation_required":
        status = "disambiguation_required"
    elif manual_grounded:
        status = "complete_grounded"
    elif has_visual:
        status = "visual_only_unverified"
    else:
        status = "insufficient_evidence"

    detected_brand = vis.get("machine_brand") if vis else None
    fault_code = vis.get("error_code") if vis else None

    # Resolve machine name from pinned context or first verified citation
    resolved_equipment = (machine_name or "").strip() or None
    if not resolved_equipment and cits:
        resolved_equipment = cits[0].get("machine_name") or None

    equipment = {
        "name": resolved_equipment,
        "detected_brand": detected_brand,
        "fault_code": fault_code,
    }

    observed_visual = (vis.get("observed_in_image") or "").strip() if has_visual and vis else None

    # Clearly separate observed facts from manual-derived/suspected items
    abnormalities: list[dict[str, str]] = []
    if fault_code:
        abnormalities.append({
            "item": f"Fault code detected in image: {fault_code}",
            "source": "observed_in_image",
        })
    if response.get("error_meaning") and manual_grounded:
        abnormalities.append({
            "item": str(response["error_meaning"]).strip(),
            "source": "oem_manual_context",
        })
    for cause in (response.get("probable_causes") or [])[:5]:
        cause_str = str(cause).strip()
        if cause_str:
            abnormalities.append({
                "item": cause_str,
                "source": "oem_manual_context" if manual_grounded else "suspected_from_query",
            })

    # Image quality & confidence limitations
    quality = (vis.get("image_quality") or "not_applicable") if vis else "not_applicable"
    quality_warnings: list[str] = list((vis.get("quality_warnings") or []) if vis else [])
    limitations: list[str] = list((vis.get("inferred_or_uncertain") or []) if vis else [])

    if vis and not vis.get("available"):
        reason = vis.get("unavailable_reason") or "APEX visual inspection was unavailable."
        if reason not in limitations:
            limitations.append(reason)
    if not manual_grounded and status != "disambiguation_required":
        msg = "No indexed OEM manual procedure was confirmed for this inspection; findings are unverified against OEM documentation."
        if msg not in limitations:
            limitations.append(msg)
    if status == "disambiguation_required":
        limitations.append("Multiple machine models match this fault code; confirm exact OEM model before acting.")

    evidence_score = response.get("evidence_score")
    confidence_level = response.get("confidence_level")

    # Deterministic severity ONLY when directly supported by concrete hazards or verified fault evidence
    hazards: list[str] = list(safety.get("hazards_detected") or [])
    loto_required = bool(safety.get("loto_required", False))
    steps = response.get("corrective_steps") or []
    has_step_warnings = any(isinstance(s, dict) and bool(s.get("warning")) for s in steps)

    if loto_required and ("high_voltage_electrical" in hazards or "hydraulic_pneumatic_pressure" in hazards):
        severity = {
            "level": "HIGH",
            "basis": f"Deterministic hazard detection ({', '.join(hazards)}); LOTO mandatory before physical intervention.",
        }
    elif manual_grounded and (has_step_warnings or len(hazards) > 0):
        severity = {
            "level": "MODERATE",
            "basis": "Manual-grounded fault with documented safety warnings or mechanical/thermal hazard context.",
        }
    elif manual_grounded:
        severity = {
            "level": "MODERATE",
            "basis": "Manual-grounded diagnostic procedure identified; verify fault condition on equipment.",
        }
    else:
        severity = {
            "level": "UNDETERMINED",
            "basis": "Insufficient verified manual or measurement evidence to assign an engineering severity rating.",
        }

    # Recommended actions (strictly from verified manual steps or conservative verification guidance)
    recommended_actions: list[str] = []
    if manual_grounded and steps:
        for s in steps:
            if isinstance(s, dict) and s.get("action"):
                num = s.get("step_number")
                prefix = f"Step {num}: " if num is not None else ""
                recommended_actions.append(f"{prefix}{str(s['action']).strip()}")
    elif status == "disambiguation_required":
        recommended_actions.append("Select the exact equipment model from the disambiguation options to retrieve the correct OEM procedure.")
    else:
        recommended_actions.append("Perform direct physical verification on the machine and consult the official OEM service manual before maintenance.")
        if quality == "poor":
            recommended_actions.append("Retake a clear, well-lit close-up photo of the fault display or component nameplate.")

    # Manual references strictly from hydrated citations
    manual_references = [
        {
            "citation_id": c.get("citation_id"),
            "manual_id": c.get("manual_id"),
            "manual_name": c.get("manual_name"),
            "machine_name": c.get("machine_name"),
            "page_start": c.get("page_start"),
            "page_end": c.get("page_end"),
            "section_path": c.get("section_path"),
        }
        for c in cits
        if isinstance(c, dict) and c.get("manual_name")
    ]

    safety_notices: list[str] = []
    if safety.get("safety_notice"):
        safety_notices.append(str(safety["safety_notice"]))
    for w in safety.get("warnings_applied") or []:
        if w and str(w) not in safety_notices:
            safety_notices.append(str(w))

    safety_requirements = {
        "loto_required": loto_required,
        "hazards_detected": hazards,
        "notices": safety_notices,
    }

    # Build a clean plain-text technician inspection record for copy/export
    lines = [
        "=== MEND-X / APEX INSPECTION SUMMARY ===",
        f"Timestamp (UTC): {inspected_at}",
        f"Status: {status.upper().replace('_', ' ')}",
        f"Equipment: {equipment['name'] or equipment['detected_brand'] or 'Unspecified (confirm on nameplate)'}",
    ]
    if fault_code:
        lines.append(f"Detected Code: {fault_code}")
    lines.append(f"Severity: {severity['level']} — {severity['basis']}")
    lines.append(f"LOTO Required: {'YES (MANDATORY)' if loto_required else 'Not deterministically triggered — follow site safety rules'}")
    lines.append("Human Verification Required: YES (AI inspection is advisory only)")
    if observed_visual:
        lines.append(f"\nObserved Visual Condition (APEX):\n{observed_visual}")
    if abnormalities:
        lines.append("\nDetected / Suspected Abnormalities:")
        for ab in abnormalities:
            lines.append(f"- [{ab['source']}] {ab['item']}")
    if recommended_actions:
        lines.append("\nRecommended Actions:")
        for act in recommended_actions:
            lines.append(f"- {act}")
    if manual_references:
        lines.append("\nOEM Manual References:")
        for ref in manual_references:
            lines.append(f"- {ref['manual_name']} (pp. {ref['page_start']}-{ref['page_end']})")
    if limitations:
        lines.append("\nLimitations & Uncertainty:")
        for lim in limitations:
            lines.append(f"- {lim}")
    if safety_notices:
        lines.append("\nSafety Notices:")
        for sn in safety_notices:
            lines.append(f"- {sn}")

    return {
        "inspected_at": inspected_at,
        "status": status,
        "equipment": equipment,
        "observed_visual_condition": observed_visual,
        "detected_or_suspected_abnormalities": abnormalities,
        "image_quality_and_limitations": {
            "quality": quality,
            "warnings": quality_warnings,
            "confidence_level": confidence_level,
            "evidence_score": evidence_score,
            "limitations": limitations,
        },
        "severity": severity,
        "recommended_actions": recommended_actions,
        "manual_references": manual_references,
        "safety_requirements": safety_requirements,
        "human_verification_required": True,
        "plain_text_report": "\n".join(lines),
    }
