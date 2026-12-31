"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Car,
  ExternalLink,
  FileText,
  Gift,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Palette,
  Settings,
} from "lucide-react";
import { cn } from "cn";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { authClient } from "@/features/admin/lib/auth-client";

const menuLabelClass = "truncate group-data-[collapsible=icon]:hidden";

const navBtnClass = cn(
  "h-10 gap-x-3 px-3",
  "group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:overflow-hidden",
  "hover:bg-gradient-to-r hover:from-[#eaf2fc] hover:to-transparent hover:text-[#075bc7]",
  "data-[active=true]:bg-gradient-to-r data-[active=true]:from-[#d4e8fc] data-[active=true]:to-[#eef5fd] data-[active=true]:font-medium data-[active=true]:text-[#075bc7]",
);

type MenuItem = {
  title: string;
  url: string;
  icon: typeof LayoutDashboard;
  adminOnly?: boolean;
};

const menuGroups: { label?: string; items: MenuItem[] }[] = [
  {
    items: [{ title: "Tổng quan", url: "/admin", icon: LayoutDashboard }],
  },
  {
    label: "Sản phẩm & đại lý",
    items: [
      { title: "Xe & thông số PDP", url: "/admin/vehicles", icon: Car, adminOnly: true },
      { title: "Blog", url: "/admin/blog-posts", icon: FileText },
    ],
  },
  {
    label: "Landing",
    items: [
      {
        title: "Banner",
        url: "/admin/landing/banner",
        icon: ImageIcon,
        adminOnly: true,
      },
      {
        title: "Ưu đãi",
        url: "/admin/landing/promo",
        icon: Gift,
        adminOnly: true,
      },
    ],
  },
  {
    label: "Cài đặt",
    items: [
      {
        title: "Thông tin đại lý",
        url: "/admin/settings/information",
        icon: Settings,
        adminOnly: true,
      },
      {
        title: "Bảng màu xe",
        url: "/admin/settings/vehicle-colors",
        icon: Palette,
        adminOnly: true,
      },
    ],
  },
  {
    label: "Khách hàng",
    items: [{ title: "Liên hệ", url: "/admin/contacts", icon: MessageSquare }],
  },
];

export function AppSidebar({ role }: { role: string }) {
  const pathname = usePathname();

  async function logout() {
    await authClient.signOut();
    window.location.href = "/login";
  }

  return (
    <Sidebar
      collapsible="icon"
      className="border-[#e8edf3] border-r bg-white group-data-[collapsible=icon]:overflow-hidden"
    >
      <SidebarHeader className="h-12 shrink-0 justify-center gap-0 border-b border-[#e8edf3] p-0 px-2 group-data-[collapsible=icon]:px-0">
        <SidebarMenu className="group-data-[collapsible=icon]:items-center">
          <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
            <SidebarMenuButton
              asChild
              tooltip="VinFast Admin"
              className={cn(
                "h-9 gap-x-3 px-2 hover:bg-gradient-to-r hover:from-[#eaf2fc] hover:to-transparent hover:text-[#075bc7]",
                "group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:justify-center",
              )}
            >
              <Link
                href="/admin"
                className="flex w-full min-w-0 items-center gap-3 group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#075bc7] text-[10px] font-black leading-none text-white group-data-[collapsible=icon]:h-7 group-data-[collapsible=icon]:w-7">
                  VF
                </span>
                <span className="truncate text-sm font-semibold group-data-[collapsible=icon]:hidden">
                  VinFast Admin
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {menuGroups.map((group, idx) => (
          <SidebarGroup key={group.label ?? `g-${idx}`}>
            {group.label ? (
              <SidebarGroupLabel className="text-[#536278] group-data-[collapsible=icon]:hidden">
                {group.label}
              </SidebarGroupLabel>
            ) : null}
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items
                  .filter((i) => !i.adminOnly || role === "admin")
                  .map((item) => (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        asChild
                        tooltip={item.title}
                        className={navBtnClass}
                        isActive={
                          item.url === "/admin"
                            ? pathname === "/admin"
                            : pathname.startsWith(item.url)
                        }
                      >
                        <Link href={item.url}>
                          <item.icon className="size-4 shrink-0" />
                          <span className={menuLabelClass}>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="border-t border-[#e8edf3]">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild className={navBtnClass}>
              <Link href="/" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-4 shrink-0" />
                <span className={menuLabelClass}>Xem website</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Đăng xuất"
              className={navBtnClass}
              onClick={logout}
            >
              <LogOut className="size-4 shrink-0" />
              <span className={menuLabelClass}>Đăng xuất</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}