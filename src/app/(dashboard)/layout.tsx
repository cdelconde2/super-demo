import { DemoDashboardShell } from "@/components/dashboard/demo-dashboard-shell"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DemoDashboardShell>{children}</DemoDashboardShell>
}
