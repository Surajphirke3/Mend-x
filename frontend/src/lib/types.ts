export interface User {
  id: string;
  email: string;
  role: "admin" | "manager" | "technician";
  full_name: string | null;
  is_active: boolean;
}

export interface Machine {
  id: string;
  name: string;
  model?: string;
  manufacturer?: string;
  category?: string;
}

export interface Manual {
  id: string;
  title: string;
  machine_id?: string | null;
  machine_name?: string | null;
  processing_status: "pending" | "processing" | "completed" | "failed" | "reprocessing";
  manual_type?: string;
  version?: string | null;
  language?: string;
  original_filename: string;
  file_size_bytes?: number | null;
  page_count?: number | null;
  chunk_count?: number;
  created_at: string;
  processing_error?: string | null;
}

export interface CorrectionStep {
  step_number: number;
  action: string;
  warning?: string;
  citation_ids: string[];
}

export interface Citation {
  citation_id: string;
  chunk_id: string;
  manual_id?: string;
  manual_name: string;
  machine_name: string;
  page_start: number;
  page_end: number;
  section_path?: string;
  relevance_score: number;
  excerpt: string;
}

export interface DisambiguationOption {
  machine_id: string;
  machine_name: string;
  snippet: string;
}

export interface TroubleshootingResponse {
  answer_type:
    | "solution"
    | "disambiguation_required"
    | "insufficient_information"
    | "clarification_needed"
    | "out_of_scope"
    | "error";
  summary: string;
  answer?: string;
  error_meaning?: string;
  probable_causes: string[];
  corrective_steps: CorrectionStep[];
  citations: Citation[];
  confidence_level?: "HIGH" | "MEDIUM" | "LOW";
  evidence_score?: number;
  notes?: string;
  follow_up_suggestions: string[];
  disambiguation_options?: DisambiguationOption[];
  language_detected?: string;
  language?: string;
  model_used?: string;
  model?: string;
  retrieval_latency_ms?: number;
  rerank_latency_ms?: number;
  llm_latency_ms?: number;
  total_latency_ms?: number;
  latency_breakdown?: {
    retrieval_ms?: number;
    rerank_ms?: number;
    llm_ms?: number;
  };
  ocr_result?: {
    available?: boolean;
    provider?: string;
    error_code?: string | null;
    machine_brand?: string | null;
    extracted_text?: string;
    visual_observation?: string;
    summary?: string;
    image_quality?: string;
    quality_warnings?: string[];
    uncertainty_flags?: string[];
    requires_human_verification?: boolean;
    model_used?: string | null;
    device?: string;
    latency_ms?: number;
    from_cache?: boolean;
    unavailable_reason?: string | null;
  };
  visual_analysis?: VisualAnalysis | null;
  safety_validation?: SafetyValidation | null;
  inspection_summary?: InspectionSummary | null;
  metadata?: Record<string, any>;
}

export interface InspectionSummary {
  inspected_at: string;
  status:
    | "complete_grounded"
    | "visual_only_unverified"
    | "insufficient_evidence"
    | "disambiguation_required"
    | string;
  equipment: {
    name?: string | null;
    detected_brand?: string | null;
    fault_code?: string | null;
  };
  observed_visual_condition?: string | null;
  detected_or_suspected_abnormalities: Array<{
    item: string;
    source: "observed_in_image" | "oem_manual_context" | "suspected_from_query" | string;
  }>;
  image_quality_and_limitations: {
    quality: string;
    warnings: string[];
    confidence_level?: string | null;
    evidence_score?: number | null;
    limitations: string[];
  };
  severity: {
    level: "CRITICAL" | "HIGH" | "MODERATE" | "UNDETERMINED" | string;
    basis: string;
  };
  recommended_actions: string[];
  manual_references: Array<{
    citation_id?: string;
    manual_id?: string;
    manual_name: string;
    machine_name?: string;
    page_start?: number;
    page_end?: number;
    section_path?: string;
  }>;
  safety_requirements: {
    loto_required: boolean;
    hazards_detected: string[];
    notices: string[];
  };
  human_verification_required: boolean;
  plain_text_report: string;
}

export interface VisualAnalysis {
  available: boolean;
  observed_in_image: string;
  manual_grounded: boolean;
  inferred_or_uncertain: string[];
  requires_human_verification: boolean;
  image_quality?: string;
  quality_warnings?: string[];
  error_code?: string | null;
  machine_brand?: string | null;
  model_used?: string | null;
  device?: string;
  latency_ms?: number;
  from_cache?: boolean;
  unavailable_reason?: string | null;
}

export interface SafetyValidation {
  loto_required: boolean;
  hazards_detected: string[];
  requires_human_verification: boolean;
  safety_notice?: string | null;
  warnings_applied?: string[];
}

export interface ApexStatusData {
  status: "ready" | "standby" | "loading" | "disabled" | "unavailable" | string;
  available: boolean;
  enabled?: boolean;
  loaded: boolean;
  loading?: boolean;
  model_name?: string;
  checkpoint_name?: string;
  checkpoint_found?: boolean;
  checkpoint_path?: string;
  missing_files?: string[];
  architecture?: string;
  base_model?: string;
  parameters?: string;
  device?: string;
  dtype?: string;
  load_time_s?: number | null;
  inference_count?: number;
  avg_latency_ms?: number | null;
  cache_entries?: number;
  reason?: string | null;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  image_data?: string;
  model?: string;
  response?: TroubleshootingResponse;
  timestamp: string;
}

export interface AIModel {
  id: string;
  name: string;
  type: string;
  speed: string;
  max_tokens?: number;
  description?: string;
  context_window?: number;
  recommended_for?: string;
  supports_vision?: boolean;
  provider: string;
}

export interface SystemStatusData {
  chromadb: {
    status: string;
    collection: string;
    metric: string;
    vector_count: number;
    latency_ms: number;
    persist_dir?: string;
  };
  database: {
    status: string;
    latency_ms?: number;
    error?: string;
  };
  redis: {
    status: string;
    latency_ms?: number;
    detail?: string;
  };
  cache: {
    status: string;
    embedding_cache_ttl: number;
    retrieval_cache_ttl: number;
    strategy: string;
  };
  groq: {
    status: string;
    default_model: string;
    models_available: number;
  };
  apex?: ApexStatusData;
  runtime: {
    app_name: string;
    version: string;
    environment: string;
    python_version: string;
    os: string;
    uptime_seconds: number;
  };
}

export interface ManualChunk {
  id: string;
  chunk_index: number;
  chunk_type: string;
  content: string;
  content_tokens?: number;
  page_start?: number;
  page_end?: number;
  section_path?: string;
  error_codes_present: string[];
}

export interface SearchResultItem {
  chunk_id: string;
  manual_id: string;
  manual_title: string;
  machine_id?: string | null;
  machine_name?: string | null;
  page_start: number;
  page_end: number;
  section_path?: string | null;
  similarity_score: number;
  excerpt: string;
}
