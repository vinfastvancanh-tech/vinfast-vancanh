import { requireAdmin } from "@/features/admin/lib/session";

export default async function VehiclesAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return children;
}