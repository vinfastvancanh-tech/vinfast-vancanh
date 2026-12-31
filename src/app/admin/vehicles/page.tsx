"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  EntityContainer,
  EntityHeader,
} from "@/features/admin/components/entity-components";
import { CursorPaginationBar } from "@/features/admin/components/cursor-pagination-bar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { useDebouncedValue } from "@/features/shared/hooks/use-debounced-value";
import { VEHICLE_CATEGORIES } from "@/features/vehicles/lib/vehicle-categories";

type VehicleRow = {
  id: string;
  name: string;
  category: string;
  isPublished: boolean;
};

type CategoryFilter = "all" | (typeof VEHICLE_CATEGORIES)[number];
type PublishedFilter = "all" | "published" | "hidden";

export default function AdminVehiclesPage() {
  const [nameQuery, setNameQuery] = useState("");
  const debouncedNameQuery = useDebouncedValue(nameQuery, 300);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [publishedFilter, setPublishedFilter] =
    useState<PublishedFilter>("all");

  const listParams = useMemo(() => {
    const params: Record<string, string | undefined> = {};
    const q = debouncedNameQuery.trim();
    if (q) params.search = q;
    if (categoryFilter !== "all") params.category = categoryFilter;
    if (publishedFilter === "published") params.published = "true";
    if (publishedFilter === "hidden") params.published = "false";
    return params;
  }, [debouncedNameQuery, categoryFilter, publishedFilter]);

  const list = useAdminCursorList<VehicleRow>({
    queryKey: ["admin", "vehicles"],
    resourcePath: "vehicles",
    extraSearchParams: listParams,
  });

  return (
    <EntityContainer
      header={
        <EntityHeader
          title="Xe trưng bày"
          trailing={<Button size="sm" variant="outline" asChild><Link href="/admin/vehicles/price-sync">Đồng bộ bảng giá</Link></Button>}
          newButtonHref="/admin/vehicles/new"
          newButtonLabel="Thêm xe"
        />
      }
      search={
        <div className="flex flex-col gap-3 rounded-lg border border-[#e8edf3] bg-[#fcfcfd] p-4 sm:flex-row sm:items-end sm:gap-4">
          <div className="min-w-[180px] flex-[1.2]">
            <Label className="text-xs text-muted-foreground">Tên xe</Label>
            <Input
              type="search"
              className="relative z-[1] mt-1 bg-white"
              placeholder="Tìm theo tên..."
              value={nameQuery}
              onChange={(e) => setNameQuery(e.target.value)}
              aria-label="Tìm xe theo tên"
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          <div className="min-w-[160px] flex-1">
            <Label className="text-xs text-muted-foreground">Hạng xe</Label>
            <Select
              value={categoryFilter}
              onValueChange={(v) => setCategoryFilter(v as CategoryFilter)}
            >
              <SelectTrigger className="mt-1 w-full bg-white">
                <SelectValue placeholder="Tất cả hạng" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả hạng</SelectItem>
                {VEHICLE_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="min-w-[160px] flex-1">
            <Label className="text-xs text-muted-foreground">
              Chế độ hiển thị
            </Label>
            <Select
              value={publishedFilter}
              onValueChange={(v) => setPublishedFilter(v as PublishedFilter)}
            >
              <SelectTrigger className="mt-1 w-full bg-white">
                <SelectValue placeholder="Tất cả" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="published">Có</SelectItem>
                <SelectItem value="hidden">Không</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      }
      pagination={
        <CursorPaginationBar
          entityLabel="xe"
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
            <TableHead>Tên</TableHead>
            <TableHead>Phân khúc</TableHead>
            <TableHead>Hiển thị</TableHead>
            <TableHead className="w-[100px]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {list.isPending ? (
            <AdminTableSkeleton
              columns={[
                { skeletonClassName: "h-4 w-40 max-w-full" },
                { skeletonClassName: "h-4 w-20" },
                { skeletonClassName: "h-4 w-8" },
                { skeletonClassName: "h-4 w-10" },
              ]}
            />
          ) : null}
          {!list.isPending && list.data && list.data.items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-muted-foreground">
                Không có xe phù hợp bộ lọc.
              </TableCell>
            </TableRow>
          ) : null}
          {!list.isPending && list.data
            ? list.data.items.map((v) => (
            <TableRow key={v.id}>
              <TableCell className="font-medium">{v.name}</TableCell>
              <TableCell>{v.category}</TableCell>
              <TableCell>{v.isPublished ? "Có" : "Không"}</TableCell>
              <TableCell>
                <Button variant="link" className="h-auto p-0" asChild>
                  <Link
                    href={`/admin/vehicles/${v.id}`}
                    aria-label={`Sửa xe ${v.name}`}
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