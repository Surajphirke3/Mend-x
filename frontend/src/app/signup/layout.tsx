import type { Metadata } from "next";

export const metadata: Metadata = { title: "Create an account", description: "Ask for a Mend-x account as a technician or an admin." };

export default function SignUpLayout({ children }: { children: React.ReactNode }) {
  return children;
}
