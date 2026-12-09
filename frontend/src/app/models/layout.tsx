import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Apex — the Mend-x repair model",
  description:
    "Apex is the Mend-x repair model: it reads your machine's manual and gives simple, cited repair steps.",
  openGraph: {
    title: "Apex — the Mend-x repair model | MEND - X",
    description:
      "Simple repair steps from the manual, with the page number, in seconds.",
    url: "https://mend-x.dimensitylabs.dev/models/apex",
  },
};

export default function ModelsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
