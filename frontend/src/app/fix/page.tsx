"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import ChatInterface from "@/components/chat/ChatInterface";
import RequireUser from "@/components/common/RequireUser";

/** ?c= opens an earlier question; ?prompt= and ?machine= fill the form (used by Search). */
function Fix() {
  const q = useSearchParams();
  return <ChatInterface conversationId={q.get("c")} prompt={q.get("prompt") ?? ""} promptMachine={q.get("machine")} />;
}

export default function FixPage() {
  return (
    <RequireUser>
      <ConsoleLayout>
        <Suspense>
          <Fix />
        </Suspense>
      </ConsoleLayout>
    </RequireUser>
  );
}
