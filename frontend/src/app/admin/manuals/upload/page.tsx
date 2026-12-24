import { redirect } from "next/navigation";

/** There is one upload page for everyone now. */
export default function AdminUploadPage() {
  redirect("/upload");
}
