import type { Metadata } from "next";

const title = "Why Mend-x";
const description = "Most of the time a machine is stopped goes into looking for the right manual page. Mend-x finds it for you.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} | Mend-x`, description, url: "https://mend-x.dimensitylabs.dev/problem" },
};

export default function WhyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
