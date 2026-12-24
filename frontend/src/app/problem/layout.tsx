import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Finding the fix takes too long",
  description:
    "Why a stopped machine stays stopped, and how MEND-X gets a worker to the right manual page faster.",
  openGraph: {
    title: "Finding the fix takes too long | MEND - X",
    description:
      "Get a worker to the right manual page faster.",
    url: "https://mend-x.dimensitylabs.dev/problem",
  },
};

export default function ProblemLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
