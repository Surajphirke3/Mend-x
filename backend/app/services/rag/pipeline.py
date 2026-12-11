from __future__ import annotations

import time
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.logging import get_logger
from app.services.ai.model_router import ModelRouter
from app.services.guardrails import GuardrailsManager
from app.services.ingestion.embedder import EmbeddingService
from app.services.rag.disambiguator import MachineDisambiguator
from app.services.rag.evidence_validator import EvidenceValidator
from app.services.rag.generator import LLMGenerator
from app.services.rag.language_detector import LanguageDetector
from app.services.rag.query_classifier import QueryClassifier, QueryType
from app.services.rag.reranker import CrossEncoderReranker
from app.services.rag.retriever import HybridRetriever
from app.services.inspection_summary import build_inspection_summary
from app.services.safety import audit_step_citations, validate_industrial_safety

logger = get_logger("rag.pipeline")

_REFUSAL_RESPONSE: dict = {
    "answer_type": "insufficient_information",
    "summary": (
        "The indexed manuals do not contain sufficient information to answer this query."
    ),
    "error_meaning": None,
    "probable_causes": [],
    "corrective_steps": [],
    "citations": [],
    "confidence_level": "LOW",
    "notes": (
        "No matching evidence found in the knowledge base. "
        "Please consult the original manual or contact the manufacturer."
    ),
    "follow_up_suggestions": [
        "Try specifying the machine model",
        "Try using the exact error code format",
    ],
}


def _build_visual_analysis(ocr_result: dict | None, manual_grounded: bool) -> dict | None:
    if not ocr_result:
        return None
    observed = (ocr_result.get("visual_observation") or ocr_result.get("extracted_text") or "").strip()
    uncertainty: list[str] = list(ocr_result.get("uncertainty_flags") or [])
    if not manual_grounded and ocr_result.get("available"):
        uncertainty.append(
            "Visual observation only — no matching indexed OEM manual section was confirmed for this image."
        )
    return {
        "available": bool(ocr_result.get("available", True)),
        "observed_in_image": observed,
        "manual_grounded": manual_grounded,
        "inferred_or_uncertain": uncertainty,
        "requires_human_verification": True,
        "image_quality": ocr_result.get("image_quality", "unknown"),
        "quality_warnings": ocr_result.get("quality_warnings") or [],
        "error_code": ocr_result.get("error_code"),
        "machine_brand": ocr_result.get("machine_brand"),
        "model_used": ocr_result.get("model_used"),
        "device": ocr_result.get("device"),
        "latency_ms": ocr_result.get("latency_ms"),
        "from_cache": bool(ocr_result.get("from_cache", False)),
        "unavailable_reason": ocr_result.get("unavailable_reason"),
    }


class RAGPipeline:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self.classifier = QueryClassifier()
        self.retriever = HybridRetriever(db)
        self.reranker = CrossEncoderReranker()
        self.disambiguator = MachineDisambiguator(threshold=settings.DISAMBIGUATION_THRESHOLD)
        self.validator = EvidenceValidator(threshold=settings.EVIDENCE_SCORE_THRESHOLD)
        self.embedder = EmbeddingService()
        self.generator = LLMGenerator()
        self.language_detector = LanguageDetector()
        self.guardrails = GuardrailsManager()
        self.model_router = ModelRouter()

    async def query(
        self,
        query: str,
        machine_id: UUID | None = None,
        machine_name: str = "",
        conversation_history: list | None = None,
        model: str | None = None,
        image_data: str | None = None,
        target_language: str | None = None,
    ) -> dict:
        t0 = time.time()
        if conversation_history is None:
            conversation_history = []

        original_query = query or ""
        ocr_result = None
        if image_data:
            from app.services.ai.ocr import extract_visual_fault_data

            try:
                ocr_result = await extract_visual_fault_data(image_data, user_query=original_query)
                detected_code = ocr_result.get("error_code")
                detected_brand = ocr_result.get("machine_brand")
                extracted_text = (ocr_result.get("extracted_text") or "").strip()

                generic_phrases = [
                    "analyze image",
                    "analyze this image",
                    "what is this",
                    "error code",
                    "diagnose",
                    "check image",
                    "help",
                    "analyze this attached equipment photo for fault symptoms and diagnostic recommendations.",
                    "",
                ]
                is_generic = not query or query.strip().lower() in generic_phrases

                if ocr_result.get("available"):
                    if detected_code:
                        if is_generic:
                            query = f"Fault code {detected_code}: {extracted_text}" if extracted_text else f"Fault code {detected_code}"
                        else:
                            query = f"{query} [Fault Code: {detected_code}] {extracted_text}".strip()
                    elif extracted_text:
                        if is_generic:
                            query = extracted_text
                        else:
                            query = f"{query} [Visual Scan: {extracted_text}]".strip()

                    # If machine is not selected, attempt auto-match by detected brand
                    if not machine_id and detected_brand:
                        from app.models.machine import Machine
                        from sqlalchemy import or_, select

                        brand_res = await self.db.execute(
                            select(Machine).where(
                                or_(
                                    Machine.name.ilike(f"%{detected_brand}%"),
                                    Machine.model.ilike(f"%{detected_brand}%"),
                                    Machine.manufacturer.ilike(f"%{detected_brand}%"),
                                )
                            )
                        )
                        matched_m = brand_res.scalars().first()
                        if matched_m:
                            machine_id = matched_m.id
                            machine_name = f"{matched_m.manufacturer} {matched_m.name}"
                            logger.info("rag.ocr_auto_matched_machine", machine_id=str(machine_id), name=machine_name)
                elif is_generic:
                    # Image-only request while APEX is unavailable — fail gracefully without fabricating results
                    safety = validate_industrial_safety(
                        query=original_query,
                        response={"summary": ocr_result.get("summary") or ""},
                        has_image=True,
                    )
                    vis_obj = _build_visual_analysis(ocr_result, manual_grounded=False)
                    unavail_resp = {
                        "answer_type": "insufficient_information",
                        "summary": ocr_result.get("summary")
                        or "AI image analysis (APEX) is currently unavailable. You can still search manuals or type an error code.",
                        "error_meaning": None,
                        "probable_causes": [],
                        "corrective_steps": [],
                        "citations": [],
                        "confidence_level": "LOW",
                        "notes": ocr_result.get("unavailable_reason")
                        or "APEX visual model is not available on this server. Text-based OEM manual troubleshooting remains active.",
                        "follow_up_suggestions": [
                            "Type the fault code visible on the machine display",
                            "Search indexed manuals directly in /search",
                        ],
                        "language_detected": target_language or "en",
                        "evidence_score": 0.0,
                        "model_used": "apex_unavailable",
                        "total_latency_ms": int((time.time() - t0) * 1000),
                        "ocr_result": ocr_result,
                        "visual_analysis": vis_obj,
                        "safety_validation": safety.to_dict(),
                    }
                    unavail_resp["inspection_summary"] = build_inspection_summary(
                        query=original_query,
                        response=unavail_resp,
                        machine_name=machine_name,
                        visual_analysis=vis_obj,
                        safety_validation=unavail_resp["safety_validation"],
                        citations=[],
                    )
                    return unavail_resp
            except Exception as exc:
                logger.warning("rag.ocr_preprocessing_failed", error=str(exc))

        query_type = self.classifier.classify(query)
        has_error_code = query_type == QueryType.ERROR_CODE or (bool(ocr_result) and bool(ocr_result.get("error_code")))

        # Language detection & resolution
        detector = getattr(self, "language_detector", None)
        if target_language and target_language.lower() != "auto":
            detected_lang = target_language.lower()
            lang_name = target_language.upper()
            is_cjk = detected_lang in ("zh", "ja", "ko")
            is_rtl = detected_lang in ("ar", "ur", "he")
        elif detector:
            lang_meta = detector.detect(query)
            detected_lang = lang_meta.get("language", "en")
            lang_name = lang_meta.get("language_name", "English")
            is_cjk = lang_meta.get("is_cjk", False)
            is_rtl = lang_meta.get("is_rtl", False)
        else:
            detected_lang = "en"
            lang_name = "English"
            is_cjk = False
            is_rtl = False

        # Resolve AI model
        router = getattr(self, "model_router", None)
        if router:
            if image_data and not model:
                resolved_model = router.resolve_model(task="visual_inspection")
            elif has_error_code and not model:
                resolved_model = router.resolve_model(task="error_code_triage", explicit_model=model)
            else:
                resolved_model = router.resolve_model(task="balanced_troubleshooting", explicit_model=model)
        else:
            resolved_model = model or settings.GROQ_MODEL

        # Guardrail: input validation
        guardrails = getattr(self, "guardrails", None)
        if guardrails:
            guard_check = guardrails.check_input(query)
            if not guard_check.is_safe:
                return {
                    "answer_type": "insufficient_information",
                    "summary": "Query was blocked by safety guardrails.",
                    "error_meaning": None,
                    "probable_causes": [],
                    "corrective_steps": [],
                    "citations": [],
                    "confidence_level": "LOW",
                    "notes": guard_check.message or "Input failed validation.",
                    "follow_up_suggestions": ["Rephrase your question without special commands."],
                    "language_detected": detected_lang,
                    "evidence_score": 0.0,
                    "model_used": resolved_model,
                    "total_latency_ms": int((time.time() - t0) * 1000),
                }

        # 1. Embed
        t_emb = time.time()
        query_embedding = await self.embedder.embed_query(query)
        _emb_ms = int((time.time() - t_emb) * 1000)

        # 2. Hybrid retrieve (BM25 + vector → RRF)
        t_retr = time.time()
        fused = await self.retriever.retrieve(
            query_embedding, query, machine_id, top_k=settings.INITIAL_TOP_K
        )
        chunks = await self.retriever.fetch_chunks(fused)
        retrieval_ms = int((time.time() - t_retr) * 1000)

        # Guardrail: filter poisoned chunks (keep relevance check to EvidenceValidator so low RRF isn't misfiltered)
        if guardrails and chunks:
            safe_chunks = []
            for ch in chunks:
                check = guardrails.retrieval.validate_chunk(ch.content, relevance_score=1.0)
                if check.is_safe:
                    safe_chunks.append(ch)
                else:
                    logger.warning("rag.chunk_poisoning_filtered", chunk_id=str(getattr(ch, "chunk_id", "")))
            chunks = safe_chunks

        # 3. Cross-encoder rerank
        t_rrk = time.time()
        chunks = self.reranker.rerank(query, chunks, top_k=settings.RERANKER_TOP_K)
        rerank_ms = int((time.time() - t_rrk) * 1000)

        # 4. Disambiguation (only when machine not already pinned by caller)
        if machine_id is None:
            dis = self.disambiguator.analyze(chunks, has_error_code)
            if dis.is_ambiguous:
                logger.info("rag.disambiguation_triggered", options=len(dis.machine_options))
                vis_obj = _build_visual_analysis(ocr_result, manual_grounded=False)
                dis_resp = {
                    "answer_type": "disambiguation_required",
                    "summary": (
                        "Error code appears in manuals for multiple machines. "
                        "Please specify which machine you are troubleshooting."
                    ),
                    "error_meaning": None,
                    "probable_causes": [],
                    "corrective_steps": [],
                    "citations": [],
                    "confidence_level": None,
                    "notes": None,
                    "follow_up_suggestions": [],
                    "disambiguation_options": dis.machine_options,
                    "language_detected": detected_lang,
                    "model_used": resolved_model,
                    "retrieval_latency_ms": retrieval_ms,
                    "rerank_latency_ms": rerank_ms,
                    "total_latency_ms": int((time.time() - t0) * 1000),
                    "ocr_result": ocr_result,
                    "visual_analysis": vis_obj,
                }
                dis_resp["inspection_summary"] = build_inspection_summary(
                    query=query,
                    response=dis_resp,
                    machine_name=machine_name,
                    visual_analysis=vis_obj,
                    safety_validation=None,
                    citations=[],
                )
                return dis_resp

        # 5. Evidence sufficiency check
        evidence = self.validator.validate(chunks, machine_id)
        if not evidence.is_sufficient:
            logger.info("rag.refusal", evidence_score=evidence.evidence_score)
            resp = dict(_REFUSAL_RESPONSE)
            resp["evidence_score"] = evidence.evidence_score
            resp["language_detected"] = detected_lang
            resp["model_used"] = (
                ocr_result.get("model_used")
                if ocr_result and ocr_result.get("available")
                else resolved_model
            )
            resp["retrieval_latency_ms"] = retrieval_ms
            resp["rerank_latency_ms"] = rerank_ms
            resp["total_latency_ms"] = int((time.time() - t0) * 1000)
            resp["ocr_result"] = ocr_result
            resp["visual_analysis"] = _build_visual_analysis(ocr_result, manual_grounded=False)

            if ocr_result and ocr_result.get("available") and (
                ocr_result.get("visual_observation") or ocr_result.get("extracted_text")
            ):
                obs = ocr_result.get("visual_observation") or ocr_result.get("extracted_text")
                code_str = ocr_result.get("error_code")
                resp["summary"] = (
                    f"APEX Visual Observation (not confirmed in indexed OEM manuals): {obs}"
                )
                if code_str:
                    resp["notes"] = (
                        f"APEX detected code {code_str}, but no matching OEM manual section was found in the "
                        "knowledge base. Confirm directly on the machine and consult the OEM manual."
                    )
                else:
                    resp["notes"] = (
                        "APEX completed visual inspection of the photo, but no matching OEM manual section "
                        "was retrieved. Human verification is required before taking maintenance action."
                    )
            elif ocr_result and not ocr_result.get("available"):
                resp["notes"] = (
                    f"{ocr_result.get('unavailable_reason') or 'APEX visual inspection is unavailable.'} "
                    "No matching evidence was found in the indexed manuals for the text query."
                )

            safety = validate_industrial_safety(
                query=query,
                response=resp,
                chunks=chunks,
                has_image=bool(image_data),
            )
            resp["safety_validation"] = safety.to_dict()
            resp["inspection_summary"] = build_inspection_summary(
                query=query,
                response=resp,
                machine_name=machine_name,
                visual_analysis=resp["visual_analysis"],
                safety_validation=resp["safety_validation"],
                citations=[],
            )
            return resp

        # 6. LLM generation
        t_llm = time.time()
        llm_result = await self.generator.generate(
            query,
            evidence.top_chunks,
            machine_name,
            conversation_history,
            model=resolved_model,
            image_data=image_data,
            detected_lang=detected_lang,
        )
        llm_ms = int((time.time() - t_llm) * 1000)

        # Guardrail: output sensitive-data check
        if guardrails and llm_result.get("summary"):
            out_check = guardrails.check_output(str(llm_result.get("summary", "")))
            if not out_check.is_safe and out_check.violation_type == "sensitive_leakage":
                logger.warning("rag.output_sensitive_redacted")
                llm_result["notes"] = (
                    f"{llm_result.get('notes') or ''} [Sensitive tokens redacted by safety guardrails]".strip()
                )

        # 7. Hydrate citations with full chunk metadata + audit step citation_ids
        chunk_map = {str(i + 1): chunk for i, chunk in enumerate(evidence.top_chunks)}
        citations = []
        valid_ids: set[str] = set()
        for cit in llm_result.get("citations", []):
            cid = str(cit.get("id", ""))
            if cid in chunk_map:
                c = chunk_map[cid]
                valid_ids.add(cid)
                citations.append({
                    "citation_id": f"cit-{cid}",
                    "chunk_id": str(c.chunk_id),
                    "manual_id": str(c.manual_id) if getattr(c, "manual_id", None) else None,
                    "manual_name": c.manual_name,
                    "machine_name": c.machine_name,
                    "page_start": c.page_start,
                    "page_end": c.page_end,
                    "section_path": c.section_path,
                    "relevance_score": round(c.rrf_score, 4),
                    "excerpt": c.content[:300],
                })

        audit_step_citations(llm_result, valid_ids)

        # 8. Deterministic industrial safety & LOTO validation
        safety = validate_industrial_safety(
            query=query,
            response=llm_result,
            chunks=evidence.top_chunks,
            has_image=bool(image_data),
        )

        llm_result["citations"] = citations
        llm_result["evidence_score"] = evidence.evidence_score
        llm_result["language_detected"] = detected_lang
        llm_result["language_name"] = lang_name
        llm_result["is_cjk_response"] = is_cjk
        llm_result["is_rtl_response"] = is_rtl
        llm_result["model_used"] = resolved_model
        llm_result["retrieval_latency_ms"] = retrieval_ms
        llm_result["rerank_latency_ms"] = rerank_ms
        llm_result["llm_latency_ms"] = llm_ms
        llm_result["total_latency_ms"] = int((time.time() - t0) * 1000)
        llm_result["disambiguation_options"] = None
        llm_result["ocr_result"] = ocr_result
        llm_result["visual_analysis"] = _build_visual_analysis(ocr_result, manual_grounded=True)
        llm_result["safety_validation"] = safety.to_dict()
        llm_result["inspection_summary"] = build_inspection_summary(
            query=query,
            response=llm_result,
            machine_name=machine_name,
            visual_analysis=llm_result["visual_analysis"],
            safety_validation=llm_result["safety_validation"],
            citations=citations,
        )

        logger.info(
            "rag.query_completed",
            query_type=query_type,
            model=resolved_model,
            loto_required=safety.loto_required,
            latency_ms=llm_result["total_latency_ms"],
        )
        return llm_result
