import type { Metadata } from "next";

const title = "Watch it work";
const description = "One sample fault, from the alarm code to the repair steps.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} | Mend-x`, description, url: "https://mend-x.dimensitylabs.dev/watch" },
};

export default function WatchLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
