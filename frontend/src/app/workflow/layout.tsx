import type { Metadata } from "next";

const title = "How it works";
const description = "From alarm to fixed in four steps.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} | Mend-x`, description, url: "https://mend-x.dimensitylabs.dev/workflow" },
};

export default function WorkflowLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
