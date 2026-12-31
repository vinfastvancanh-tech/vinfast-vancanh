"use client";

import dynamic from "next/dynamic";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AdminTopBar } from "@/features/admin/components/admin-top-bar";

const AppSidebar = dynamic(
  () =>
    import("@/features/admin/components/app-sidebar").then((mod) => mod.AppSidebar),
  {
    ssr: false,
    loading: () => (
      <div
        className="w-0 shrink-0 overflow-hidden md:w-64 md:border-r md:border-[#e8edf3] md:bg-white"
        aria-hidden
      />
    ),
  },
);

export function AdminLayoutClient({
  role,
  children,
}: {
  role: string;
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider defaultOpen className="h-svh min-h-0 overflow-hidden">
      <AppSidebar role={role} />
      <SidebarInset
        data-admin-shell
        className="flex h-svh flex-col overflow-hidden bg-[#f7f8fa]"
      >
        <AdminTopBar />
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden">
          <div className="flex min-h-full flex-1 flex-col">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}