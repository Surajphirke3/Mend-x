import type { Metadata } from "next";

const title = "Fix a machine";
const description = "Type the alarm code or send a photo, and get the steps from the manual.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} | Mend-x`, description, url: "https://mend-x.dimensitylabs.dev/fix" },
};

export default function FixLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
