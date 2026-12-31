import { VehicleEditDraftProvider } from "@/features/admin/components/vehicle-edit-draft";

export default async function VehicleEditLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <VehicleEditDraftProvider vehicleId={id}>{children}</VehicleEditDraftProvider>
  );
}