import { redirect } from "next/navigation";

/** There is one upload page for admins and managers. */
export default function AdminUploadPage() {
  redirect("/upload");
}
