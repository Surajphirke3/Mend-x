"use client";

import Link from "next/link";
import Image from "next/image";

/** Mend-x logo. Both versions are in the page; CSS shows the one for the current theme. */
export default function Logo({ href, name = true, label }: { href: string; name?: boolean; label?: string }) {
  return (
    <Link href={href} className="logo" aria-label={label ?? "Mend-x"}>
      <Image src="/brand-icon-light.png" alt="" width={35} height={28} className="dark:hidden" priority />
      <Image src="/brand-icon-dark.png" alt="" width={39} height={28} className="hidden dark:block" />
      {name && <span>Mend-x</span>}
    </Link>
  );
}
