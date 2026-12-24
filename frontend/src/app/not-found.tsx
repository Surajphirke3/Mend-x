"use client";

import Link from "next/link";
import LandingLayout from "@/components/landing/LandingLayout";
import { useLanguage } from "@/lib/i18n/context";

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <LandingLayout>
      <main className="mx-wrap mx-section" style={{ minHeight: "60vh", alignItems: "flex-start", justifyContent: "center" }}>
        <span className="mx-lcd mx-lcd-big">404</span>
        <h1 className="mx-title mx-h2">{t("nav.notFound")}</h1>
        <Link href="/" className="mx-btn mx-btn-primary">
          {t("nav.home")}
        </Link>
      </main>
    </LandingLayout>
  );
}
