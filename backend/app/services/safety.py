from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Any


_HAZARD_RULES: list[tuple[str, re.Pattern[str], str]] = [
    (
        "high_voltage_electrical",
        re.compile(
            r"\b(high[\s-]?voltage|dc[\s-]?bus|capacitor|inverter|vfd|400\s*v|480\s*v|380\s*v|three[\s-]?phase|"
            r"breaker|contactor|terminal\s+block|power\s+unit|infeed|overvoltage|overcurrent|short[\s-]?circuit|"
            r"insulation|ground\s+fault|servo\s+drive|wiring|electrical\s+cabinet)\b",
            re.IGNORECASE,
        ),
        "Electrical/High-Voltage Hazard: Apply Lockout/Tagout (LOTO), isolate main supply, verify zero energy, and allow DC-bus capacitors to fully discharge per OEM manual before touching terminals.",
    ),
    (
        "hydraulic_pneumatic_pressure",
        re.compile(
            r"\b(hydraulic|pneumatic|high[\s-]?pressure|accumulator|coolant\s+pump|valve|manifold|pressure\s+relief|air\s+line)\b",
            re.IGNORECASE,
        ),
        "Stored Pressure Hazard: Apply LOTO and bleed/relieve all hydraulic or pneumatic line pressure before loosening fittings or opening housings.",
    ),
    (
        "mechanical_moving_parts",
        re.compile(
            r"\b(spindle|robotic\s+arm|servo\s+motor|conveyor|gearbox|belt|pulley|pinch|crush|axis\s+drive|chuck|turret)\b",
            re.IGNORECASE,
        ),
        "Mechanical Motion Hazard: Apply LOTO, verify zero motion and mechanically block suspended/moving axes before entering the work envelope.",
    ),
    (
        "thermal_burn",
        re.compile(
            r"\b(overheat|thermal\s+cutoff|hot\s+surface|burn|heatsink|motor\s+temperature|boiler|heater)\b",
            re.IGNORECASE,
        ),
        "Thermal Hazard: Allow equipment and heatsinks to cool below safe touch temperatures and wear appropriate thermal PPE before inspection.",
    ),
]

_LOTO_MENTION_RE = re.compile(r"\b(loto|lockout|tagout|de-?energize|isolate\s+power|disconnect\s+power)\b", re.IGNORECASE)


@dataclass
class SafetyValidationResult:
    loto_required: bool = False
    hazards_detected: list[str] = field(default_factory=list)
    requires_human_verification: bool = True
    safety_notice: str | None = None
    warnings_applied: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "loto_required": self.loto_required,
            "hazards_detected": self.hazards_detected,
            "requires_human_verification": self.requires_human_verification,
            "safety_notice": self.safety_notice,
            "warnings_applied": self.warnings_applied,
        }


def validate_industrial_safety(
    *,
    query: str,
    response: dict[str, Any],
    chunks: list[Any] | None = None,
    has_image: bool = False,
) -> SafetyValidationResult:
    """
    Deterministic application-level safety & LOTO validation.
    Never relies solely on generative AI to enforce hazard warnings or human verification.
    """
    corpus_parts: list[str] = [query or ""]
    if response.get("summary"):
        corpus_parts.append(str(response["summary"]))
    if response.get("error_meaning"):
        corpus_parts.append(str(response["error_meaning"]))
    for cause in response.get("probable_causes") or []:
        corpus_parts.append(str(cause))
    for step in response.get("corrective_steps") or []:
        if isinstance(step, dict):
            corpus_parts.append(str(step.get("action") or ""))
            corpus_parts.append(str(step.get("warning") or ""))
    for chunk in chunks or []:
        content = getattr(chunk, "content", None)
        if content:
            corpus_parts.append(str(content)[:600])

    combined = "\n".join(corpus_parts)
    hazards: list[str] = []
    warnings: list[str] = []

    for hazard_id, pattern, notice in _HAZARD_RULES:
        if pattern.search(combined):
            hazards.append(hazard_id)
            warnings.append(notice)

    loto_required = any(
        h in hazards
        for h in ("high_voltage_electrical", "hydraulic_pneumatic_pressure", "mechanical_moving_parts")
    )

    # Check if corrective_steps already explicitly mention LOTO
    steps = response.get("corrective_steps") or []
    existing_loto = any(
        isinstance(s, dict)
        and (_LOTO_MENTION_RE.search(str(s.get("warning") or "")) or _LOTO_MENTION_RE.search(str(s.get("action") or "")))
        for s in steps
    )

    primary_notice: str | None = None
    if warnings:
        primary_notice = warnings[0]
        # Deterministically attach LOTO safety notice to step 1 if hazardous and omitted by LLM
        if loto_required and steps and isinstance(steps[0], dict) and not existing_loto:
            existing_warn = (steps[0].get("warning") or "").strip()
            steps[0]["warning"] = (
                f"{primary_notice} {existing_warn}".strip() if existing_warn else primary_notice
            )

    if has_image and not primary_notice:
        primary_notice = (
            "Visual AI inspection is advisory only. Confirm fault codes, measurements, and equipment state "
            "directly on the machine and verify against the OEM manual before performing maintenance."
        )

    # Always require qualified human verification for industrial diagnostics / visual inspections
    requires_human = True

    return SafetyValidationResult(
        loto_required=loto_required,
        hazards_detected=hazards,
        requires_human_verification=requires_human,
        safety_notice=primary_notice,
        warnings_applied=warnings,
    )


def audit_step_citations(response: dict[str, Any], valid_citation_indices: set[str]) -> None:
    """Remove any phantom citation_ids from corrective_steps that are not backed by hydrated citations."""
    steps = response.get("corrective_steps")
    if not isinstance(steps, list):
        return
    for step in steps:
        if not isinstance(step, dict):
            continue
        raw_ids = step.get("citation_ids")
        if not isinstance(raw_ids, list):
            step["citation_ids"] = []
            continue
        cleaned = []
        for cid in raw_ids:
            norm = str(cid).replace("cit-", "").strip()
            if norm in valid_citation_indices:
                cleaned.append(norm)
        step["citation_ids"] = cleaned
