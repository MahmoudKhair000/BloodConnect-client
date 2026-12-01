"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { DashboardShell } from "@/app/components/shared/DashboardShell";
import { PortalGuard } from "@/app/components/shared/PortalGuard";

export default function HospitalLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/hospital/login") return <>{children}</>;
  return (
    <DashboardShell
      variant="hospital"
      title="Hospital Operations"
      subtitle="Staff workspace"
    >
      <PortalGuard portal="staffMember">{children}</PortalGuard>
    </DashboardShell>
  );
}
