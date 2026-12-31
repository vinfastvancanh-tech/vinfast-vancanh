"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";

const tabs = [
  {
    slug: "",
    label: "Danh mục",
    href: (id: string) => `/admin/vehicles/${id}`,
  },
  {
    slug: "pdp-summary",
    label: "Chỉ số tóm tắt",
    href: (id: string) => `/admin/vehicles/${id}/pdp-summary`,
  },
  {
    slug: "pdp-features",
    label: "Tính năng",
    href: (id: string) => `/admin/vehicles/${id}/pdp-features`,
  },
  {
    slug: "pdp-highlights",
    label: "Điểm nổi bật",
    href: (id: string) => `/admin/vehicles/${id}/pdp-highlights`,
  },
  {
    slug: "pdp-specs",
    label: "Thông số kỹ thuật",
    href: (id: string) => `/admin/vehicles/${id}/pdp-specs`,
  },
] as const;

export function VehiclePdpAdminNav({
  vehicleId,
}: {
  vehicleId: string;
  /** @deprecated không hiển thị trong nav — giữ để tránh sửa hàng loạt call site */
  vehicleName?: string;
}) {
  const pathname = usePathname();

  return (
    <nav
      className="mb-3 border-b border-[#e8edf3] pb-0"
      aria-label="Nội dung trang chi tiết xe"
    >
      <ul className="-mb-px flex gap-0 overflow-x-auto overscroll-x-contain [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map((tab) => {
          const href = tab.href(vehicleId);
          const active =
            tab.slug === ""
              ? pathname === `/admin/vehicles/${vehicleId}`
              : pathname.startsWith(href);
          return (
            <li key={tab.slug || "catalog"} className="shrink-0">
              <Link
                href={href}
                className={cn(
                  "inline-flex max-w-[min(100vw-2rem,14rem)] border-b-2 px-2.5 py-2 text-center text-xs leading-snug transition-colors sm:max-w-none sm:px-3 sm:text-sm",
                  active
                    ? "border-[#075bc7] font-medium text-[#075bc7]"
                    : "border-transparent text-[#536278] hover:border-[#cfd8e6] hover:text-[#1a2332]",
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}