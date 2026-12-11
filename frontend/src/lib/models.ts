export interface ModelFeature {
  title: string;
  desc: string;
  icon: string;
}

export interface ModelMetric {
  label: string;
  value: string;
  unit?: string;
}

export interface ModelSpec {
  label: string;
  value: string;
}

export interface ModelUseCase {
  scenario: string;
  response: string;
}

export interface AIModel {
  id: string;
  name: string;
  tier: string;
  tagline: string;
  color: string;
  colorDim: string;
  colorBg: string;
  colorBorder: string;
  gradient: string;
  glowColor: string;
  model: string;
  provider: string;
  latency: string;
  useCase: string;
  longDesc: string;
  features: ModelFeature[];
  metrics: ModelMetric[];
  specs: ModelSpec[];
  useCases: ModelUseCase[];
  bestFor: string[];
  notFor: string[];
}

export const MODELS: AIModel[] = [
  {
    id: "apex",
    name: "Apex",
    tier: "DOMAIN-TRAINED",
    tagline: "Maximum Reasoning. Critical Systems. Root Cause Analysis.",
    color: "#0b7a6c",
    colorDim: "#08665a",
    colorBg: "rgba(11,122,108,0.08)",
    colorBorder: "rgba(11,122,108,0.25)",
    gradient: "linear-gradient(135deg, #0b7a6c, #08665a)",
    glowColor: "rgba(11,122,108,0.35)",
    model: "MENDX_stable_finetuned (SmolVLM2-500M)",
    provider: "Local APEX Vision + OEM RAG",
    latency: "4–6s GPU / graceful CPU fallback",
    useCase: "Equipment photo inspection, manual-grounded troubleshooting, cross-manual disambiguation",
    longDesc:
      "APEX is MEND-X's fine-tuned multimodal industrial inspection model (~507M parameters, fine-tuned from SmolVLM2-500M-Video-Instruct) paired with deterministic OEM manual retrieval (RAG), confidence gating, and LOTO safety checks. Visual observations are explicitly separated from manual-grounded citations and always flagged for qualified technician verification.",
    features: [
      {
        title: "Multi-Hop Deductive Reasoning",
        desc: "Synthesizes multi-subsystem breakdowns into verified root-cause hypotheses with confidence scoring.",
        icon: "🧠",
      },
      {
        title: "Cross-Manual Disambiguation",
        desc: "Differentiates identical codes across machine models (e.g. F001 on G120 vs S120) based on equipment topology.",
        icon: "⚖️",
      },
      {
        title: "Hazard Identification",
        desc: "Mandatory detection of high-voltage, thermal, and hydraulic hazards with OSHA/ISO PPE protocols.",
        icon: "⚠️",
      },
      {
        title: "16k Deep Context",
        desc: "Processes complex technical schematics, wiring diagrams, and cross-chapter fault trees simultaneously.",
        icon: "📖",
      },
      {
        title: "Deterministic Grounding",
        desc: "Every claim strictly cited to verified manual chunk IDs, page numbers, and OEM sections.",
        icon: "🛡️",
      },
      {
        title: "LPU Accelerated",
        desc: "Full 4B parameter domain-trained reasoning executed at LPU speeds without cloud server bottlenecks.",
        icon: "🚀",
      },
    ],
    metrics: [
      { label: "Image Inspection (GPU)", value: "4.8", unit: "s (512px)" },
      { label: "Parameters", value: "507M", unit: "SmolVLM2 Fine-Tuned" },
      { label: "VRAM Footprint", value: "~1.3", unit: "GB (FP16)" },
      { label: "Context Window", value: "8,192", unit: "tokens" },
      { label: "Manual Grounding", value: "Hybrid", unit: "pgvector + FTS" },
      { label: "Safety Checks", value: "100%", unit: "Deterministic LOTO" },
    ],
    specs: [
      { label: "Checkpoint", value: "MENDX_stable_finetuned" },
      { label: "Base Model", value: "HuggingFaceTB/SmolVLM2-500M-Video-Instruct" },
      { label: "Parameters", value: "507,482,304 (~507M)" },
      { label: "Vision Runtime", value: "Local PyTorch / Transformers (CUDA + CPU fallback)" },
      { label: "Vector DB", value: "pgvector + ChromaDB" },
      { label: "Context Window", value: "8,192 tokens" },
      { label: "Graceful Fallback", value: "Full app works when APEX is unavailable" },
      { label: "Safety Layer", value: "Deterministic LOTO + Human Verification Gate" },
    ],
    useCases: [
      {
        scenario: "SINAMICS G120 vs S120 cross-manual code ambiguity",
        response:
          "Apex 4B Trained identifies that F001 represents power unit overcurrent on G120 but vector module overcurrent on S120, isolating the right procedure.",
      },
      {
        scenario: "Cascading bus fault with simultaneous motor encoder feedback loss",
        response:
          "Performs root cause analysis across drive, motor, and power supply subsystems, recommending systemic resolution.",
      },
      {
        scenario: "Safety-critical maintenance on high-voltage drive infeed",
        response:
          "Enforces lockout/tagout (LOTO) sequence, capacitor discharge verification, and PPE checks before physical intervention.",
      },
    ],
    bestFor: [
      "Critical failure root cause analysis",
      "Cross-manual fault code disambiguation",
      "Safety-critical / high-voltage equipment",
      "Cascading multi-subsystem breakdowns",
    ],
    notFor: [
      "Simple binary status inquiries",
    ],
  },
];

export function getModel(id: string): AIModel | undefined {
  const norm = id.toLowerCase();
  if (norm === "apex" || norm === "gpt-120b" || norm === "120b") {
    return MODELS[0];
  }
  return MODELS.find((m) => m.id === norm);
}
