import type { Metadata } from "next";

const title = "Apex";
const description = "Apex is the AI model inside Mend-x. It reads the manual pages and writes the repair steps, with the page number.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} | Mend-x`, description, url: "https://mend-x.dimensitylabs.dev/models/apex" },
};

export default function ModelsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
