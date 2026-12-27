"use client";

import ConsoleLayout from "@/components/console/ConsoleLayout";
import RequireUser from "@/components/common/RequireUser";
import UploadManual from "@/components/admin/UploadManual";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

export default function UploadPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  // The server only accepts manuals from admins and managers
  const allowed = user?.role === "admin" || user?.role === "manager";
  return (
    <RequireUser>
      <ConsoleLayout>
        <div className="col" style={{ gap: 6 }}>
          <h1 className="pt">{t("ui.p.upload.tag")}</h1>
          <p className="lead">{t("ui.p.upload.lead")}</p>
        </div>
        {allowed ? <UploadManual /> : <p className="note">{t("h.adminOnly")}</p>}
      </ConsoleLayout>
    </RequireUser>
  );
}
