"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { DashboardShell } from "@/app/components/shared/DashboardShell";
import { PortalGuard } from "@/app/components/shared/PortalGuard";

export default function DonorLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/donor/register" || pathname === "/donor/login") {
    return <>{children}</>;
  }
  return (
    <DashboardShell
      variant="donor"
      title="Donor Portal"
      subtitle="Donor workspace"
    >
      <PortalGuard portal="donor">{children}</PortalGuard>
    </DashboardShell>
  );
}
