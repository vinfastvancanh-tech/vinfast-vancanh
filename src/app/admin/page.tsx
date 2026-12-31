import Link from "next/link";
import {
  EntityContainer,
  EntityHeader,
} from "@/features/admin/components/entity-components";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAuth } from "@/features/admin/lib/session";

const editorCards = [
  {
    title: "Xe trưng bày",
    href: "/admin/vehicles",
    cta: "Quản lý danh mục →",
    adminOnly: true,
  },
  {
    title: "Blog",
    href: "/admin/blog-posts",
    cta: "Bài viết →",
    adminOnly: false,
  },
  {
    title: "Liên hệ",
    href: "/admin/contacts",
    cta: "Yêu cầu khách →",
    adminOnly: false,
  },
] as const;

const adminExtraCards = [
  {
    title: "Banner trang chủ",
    href: "/admin/landing/banner",
    cta: "Chỉnh hero →",
  },
  {
    title: "Ưu đãi",
    href: "/admin/landing/promo",
    cta: "Khối ưu đãi →",
  },
  {
    title: "Thông tin đại lý",
    href: "/admin/settings/information",
    cta: "Địa chỉ & mạng xã hội →",
  },
  {
    title: "Bảng màu xe",
    href: "/admin/settings/vehicle-colors",
    cta: "Palette →",
  },
] as const;

export default async function AdminDashboardPage() {
  const { role } = await requireAuth();
  const isAdmin = role === "admin";
  const cards = [
    ...editorCards.filter((c) => !c.adminOnly || isAdmin),
    ...(isAdmin ? adminExtraCards : []),
  ];

  return (
    <EntityContainer variant="plain" header={<EntityHeader title="Tổng quan" />}>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Card key={card.href} className="shadow-none">
            <CardHeader>
              <CardTitle className="text-base">{card.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <Link href={card.href} className="font-semibold text-primary">
                {card.cta}
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </EntityContainer>
  );
}