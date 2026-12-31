"use client";

import Link from "next/link";
import {
  EntityContainer,
  EntityHeader,
} from "@/features/admin/components/entity-components";
import { CursorPaginationBar } from "@/features/admin/components/cursor-pagination-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminTableSkeleton } from "@/features/admin/components/admin-table-skeleton";
import { useAdminCursorList } from "@/features/admin/hooks/use-admin-cursor-list";
import { formatAdminDateTime } from "@/features/admin/lib/format-admin-date";

type Post = {
  id: string;
  title: string;
  status: string;
  slug: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  viewCount: number;
};

function blogCategoryLabel(tags: string[] | undefined) {
  const category = tags?.[0]?.trim();
  return category || "—";
}

export default function AdminBlogPage() {
  const list = useAdminCursorList<Post>({
    queryKey: ["admin", "blog-posts"],
    resourcePath: "blog-posts",
  });

  return (
    <EntityContainer
      header={
        <EntityHeader
          title="Blog"
          newButtonHref="/admin/blog-posts/new"
          newButtonLabel="Viết bài"
        />
      }
      pagination={
        <CursorPaginationBar
          entityLabel="bài viết"
          total={list.total}
          rangeFrom={list.rangeFrom}
          rangeTo={list.rangeTo}
          pageSize={list.pageSize}
          onPageSizeChange={list.changePageSize}
          hasPreviousPage={list.hasPreviousPage}
          hasNextPage={list.hasNextPage}
          onPrevious={list.goPrevious}
          onNext={list.goNext}
          disabled={list.isFetching}
        />
      }
    >
      <Table>
        <TableHeader className="sticky top-0 z-10 bg-background">
          <TableRow>
            <TableHead>Tiêu đề</TableHead>
            <TableHead className="whitespace-nowrap">Loại bài</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead className="whitespace-nowrap">Ngày tạo</TableHead>
            <TableHead className="whitespace-nowrap">Ngày sửa</TableHead>
            <TableHead className="text-right">Lượt xem</TableHead>
            <TableHead className="w-[88px]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {list.isPending ? (
            <AdminTableSkeleton
              columns={[
                { skeletonClassName: "h-4 w-48 max-w-full" },
                { skeletonClassName: "h-4 w-24" },
                { skeletonClassName: "h-6 w-24 rounded-full" },
                { skeletonClassName: "h-4 w-28" },
                { skeletonClassName: "h-4 w-28" },
                { skeletonClassName: "ml-auto h-4 w-10" },
                { skeletonClassName: "h-4 w-8" },
              ]}
            />
          ) : null}
          {!list.isPending && list.data
            ? list.data.items.map((p) => (
            <TableRow key={p.id}>
              <TableCell className="max-w-[240px] font-medium">
                <span className="line-clamp-2">{p.title}</span>
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                {blogCategoryLabel(p.tags)}
              </TableCell>
              <TableCell>
                <Badge
                  variant={p.status === "published" ? "default" : "secondary"}
                >
                  {p.status === "published" ? "Đã xuất bản" : "Nháp"}
                </Badge>
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                {formatAdminDateTime(p.createdAt)}
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                {formatAdminDateTime(p.updatedAt)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {new Intl.NumberFormat("vi-VN").format(p.viewCount ?? 0)}
              </TableCell>
              <TableCell>
                <Button variant="link" className="h-auto p-0" asChild>
                  <Link
                    href={`/admin/blog-posts/${p.id}`}
                    aria-label={`Sửa bài ${p.title}`}
                  >
                    Sửa
                  </Link>
                </Button>
              </TableCell>
            </TableRow>
          ))
            : null}
        </TableBody>
      </Table>
    </EntityContainer>
  );
}