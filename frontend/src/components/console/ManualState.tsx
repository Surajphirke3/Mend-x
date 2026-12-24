"use client";

import { CircleCheck, TriangleAlert } from "lucide-react";
import type { Manual } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";

/** Says whether a manual can be used yet. Shape and words carry the meaning, not colour alone. */
export default function ManualState({ status }: { status: Manual["processing_status"] }) {
  const { t } = useLanguage();
  if (status === "completed") {
    return (
      <span className="mx-state ok">
        <CircleCheck />
        {t("ui.p.docs.ready")}
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="mx-state stop">
        <TriangleAlert />
        {t("ui.p.docs.failed")}
      </span>
    );
  }
  return (
    <span className="mx-state wait">
      <span className="mx-spin" style={{ width: 16, height: 16, borderWidth: 2 }} />
      {t(status === "reprocessing" ? "ui.p.docs.reprocessing" : "ui.p.docs.processing")}
    </span>
  );
}
