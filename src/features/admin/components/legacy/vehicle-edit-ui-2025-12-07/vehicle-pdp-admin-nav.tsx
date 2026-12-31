"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";

const tabs = [
  { slug: "", label: "Catalog (giá, màu)", href: (id: string) => `/admin/vehicles/${id}` },
  {
    slug: "pdp-summary",
    label: "Chỉ số tóm tắt",
    href: (id: string) => `/admin/vehicles/${id}/pdp-summary`,
  },
  {
    slug: "pdp-features",
    label: "Tính năng (callout)",
    href: (id: string) => `/admin/vehicles/${id}/pdp-features`,
  },
  {
    slug: "pdp-highlights",
    label: "Carousel highlights",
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
  vehicleName,
}: {
  vehicleId: string;
  vehicleName?: string;
}) {
  const pathname = usePathname();

  return (
    <nav
      className="mb-5 border-b border-[#e8edf3] pb-3"
      aria-label="Nội dung trang PDP"
    >
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Trang chi tiết xe {vehicleName ? `· ${vehicleName}` : ""}
      </p>
      <ul className="flex flex-wrap gap-1">
        {tabs.map((tab) => {
          const href = tab.href(vehicleId);
          const active =
            tab.slug === ""
              ? pathname === `/admin/vehicles/${vehicleId}`
              : pathname.startsWith(href);
          return (
            <li key={tab.slug || "catalog"}>
              <Link
                href={href}
                className={cn(
                  "inline-block rounded-md px-3 py-1.5 text-sm transition-colors",
                  active
                    ? "bg-[#d4e8fc] font-medium text-[#075bc7]"
                    : "text-[#536278] hover:bg-[#f2f5fa]",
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