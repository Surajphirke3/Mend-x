import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fix a machine",
  description:
    "Type the code on the machine or send a photo. Get simple repair steps with the manual page.",
  openGraph: {
    title: "Fix a machine | MEND - X",
    description:
      "Simple repair steps for a stopped machine, with the manual page.",
    url: "https://mend-x.dimensitylabs.dev/dashboard",
  },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
