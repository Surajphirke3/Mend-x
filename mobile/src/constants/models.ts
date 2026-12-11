import type { AIModel } from "@/lib/types";

export const DEFAULT_MODELS: AIModel[] = [
  {
    id: "apex",
    name: "APEX — Fine-Tuned Industrial Vision & RAG (SmolVLM2-500M)",
    type: "multimodal_vision",
    speed: "local_gpu_or_cpu",
    max_tokens: 4096,
    description:
      "MEND-X's fine-tuned SmolVLM2-500M checkpoint (MENDX_stable_finetuned, ~507M params) paired with deterministic OEM manual retrieval, citations, and LOTO safety validation.",
    recommended_for: "Equipment photo inspection, manual-grounded fault diagnosis, and OEM disambiguation",
    supports_vision: true,
    provider: "apex_local",
  },
];
