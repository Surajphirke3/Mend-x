import type { Metadata } from "next";

const title = "Dashboard";
const description = "Your machine, your last questions and quick ways to start a repair.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} | Mend-x`, description, url: "https://mend-x.dimensitylabs.dev/dashboard" },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
