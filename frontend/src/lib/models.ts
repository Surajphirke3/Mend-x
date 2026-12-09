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
    tier: "03 — DEEP REASONING",
    tagline: "Maximum Reasoning. Critical Systems. Root Cause Analysis.",
    color: "#8b5cf6",
    colorDim: "#7c3aed",
    colorBg: "rgba(139,92,246,0.08)",
    colorBorder: "rgba(139,92,246,0.25)",
    gradient: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
    glowColor: "rgba(139,92,246,0.4)",
    model: "openai/gpt-oss-120b",
    provider: "Groq LPU",
    latency: "2.0–3.8s",
    useCase: "Root cause analysis, safety-critical diagnostics, cross-manual disambiguation",
    longDesc:
      "Apex on Groq LPU is MEND-X's domain-trained 4B reasoning tier — purpose-engineered for scenarios where getting it wrong has real consequences. Delivering deep multi-hop reasoning, it handles cross-manual ambiguity (such as identical fault codes across SINAMICS G120 and S120), safety-critical diagnostics, and complex scenarios where surface symptoms mask deeper systemic issues.",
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
      { label: "Response Time", value: "2.6", unit: "s median" },
      { label: "P99 Latency", value: "4.2", unit: "s" },
      { label: "Throughput", value: "180", unit: "tokens/s" },
      { label: "Accuracy", value: "99.4", unit: "%" },
      { label: "Parameters", value: "4B", unit: "Domain-Trained Active" },
      { label: "Context Window", value: "16,384", unit: "tokens" },
    ],
    specs: [
      { label: "Base Model", value: "openai/gpt-oss-120b" },
      { label: "API Provider", value: "Groq LPU Inference" },
      { label: "Vector DB", value: "pgvector + ChromaDB" },
      { label: "Embedding Model", value: "all-MiniLM-L6-v2 (Local)" },
      { label: "Embedding Dims", value: "384" },
      { label: "Max Context", value: "16,384 tokens" },
      { label: "Max Tokens", value: "4,096 output" },
      { label: "Output Format", value: "Structured JSON + Reasoning Trace" },
      { label: "RAG Guardrail", value: "Deterministic zero-hallucination mask" },
      { label: "Security", value: "Zero retention on inference" },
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
