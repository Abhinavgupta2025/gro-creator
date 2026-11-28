import { AdminShell } from "@/components/layout/admin-shell";

/**
 * Every admin route lives under this layout.
 * Middleware already rejects non-ADMIN sessions before this runs.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
