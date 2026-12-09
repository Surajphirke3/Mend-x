import { redirect } from "next/navigation";

/** Apex is the only model now, so the models page goes straight to it. */
export default function ModelsPage() {
  redirect("/models/apex");
}
