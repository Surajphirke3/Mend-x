"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Spinner from "@/components/ui/Spinner";
import { useAuth } from "@/lib/auth-context";
import type { User } from "@/lib/types";

/** Sends people who are not signed in to the login page, and people without the role to the dashboard. */
export default function RequireUser({ roles, children }: { roles?: User["role"][]; children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const allowed = !!user && (!roles || roles.includes(user.role));
  useEffect(() => {
    if (!isLoading && !allowed) router.replace(user ? "/dashboard" : "/login");
  }, [isLoading, allowed, user, router]);
  if (!allowed)
    return (
      <div className="shell" style={{ display: "grid", placeItems: "center" }}>
        <Spinner size="lg" />
      </div>
    );
  return <>{children}</>;
}
