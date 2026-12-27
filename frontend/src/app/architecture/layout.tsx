import type { Metadata } from "next";

const title = "Inside Mend-x";
const description = "How a thick machine manual turns into a few clear repair steps.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} | Mend-x`, description, url: "https://mend-x.dimensitylabs.dev/architecture" },
};

export default function InsideLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
