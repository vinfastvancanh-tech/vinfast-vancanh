import { AdminLayoutClient } from "@/features/admin/components/admin-layout-client";
import { requireAuth } from "@/features/admin/lib/session";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { role } = await requireAuth();
  return <AdminLayoutClient role={role}>{children}</AdminLayoutClient>;
}