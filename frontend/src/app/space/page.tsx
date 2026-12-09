import { redirect } from "next/navigation";

/** The three-model space is gone: Apex is the only model. */
export default function SpacePage() {
  redirect("/models/apex");
}
