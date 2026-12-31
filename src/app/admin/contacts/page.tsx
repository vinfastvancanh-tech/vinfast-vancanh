"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  EntityContainer,
  EntityHeader,
} from "@/features/admin/components/entity-components";
import { CursorPaginationBar } from "@/features/admin/components/cursor-pagination-bar";
import { AdminTableSkeleton } from "@/features/admin/components/admin-table-skeleton";
import { useAdminCursorList } from "@/features/admin/hooks/use-admin-cursor-list";
import { useAdminMutationSync } from "@/features/admin/hooks/use-admin-mutation-sync";
import { adminApi } from "@/features/admin/lib/admin-api";

type Contact = {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  interestedModelName: string | null;
  message: string | null;
  status: string;
  createdAt: string;
};

const statusLabels: Record<string, string> = {
  new: "Mới",
  read: "Đã đọc",
  archived: "Lưu trữ",
};

export default function AdminContactsPage() {
  const router = useRouter();
  const syncAdmin = useAdminMutationSync();
  const searchParams = useSearchParams();
  const [selected, setSelected] = useState<Contact | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletePending, setDeletePending] = useState(false);
  const list = useAdminCursorList<Contact>({
    queryKey: ["admin", "contacts"],
    resourcePath: "contacts",
  });

  useEffect(() => {
    if (list.isError) {
      toast.error("Không tải được danh sách liên hệ.");
    }
  }, [list.isError]);

  useEffect(() => {
    const openId = searchParams.get("open");
    if (!openId || list.isPending || !list.data?.items.length) return;
    const contact = list.data.items.find((c) => c.id === openId);
    if (contact) setSelected(contact);
    router.replace("/admin/contacts", { scroll: false });
  }, [searchParams, list.data, list.isPending, router]);

  async function markStatus(id: string, status: "read" | "archived") {
    try {
      await adminApi.patch(`contacts/${id}`, { json: { status } });
      toast.success("Đã cập nhật");
      await syncAdmin("contacts");
      setSelected(null);
    } catch {
      toast.error("Cập nhật thất bại");
    }
  }

  async function deleteContact(id: string) {
    setDeletePending(true);
    try {
      await adminApi.delete(`contacts/${id}`);
      toast.success("Đã xóa yêu cầu liên hệ");
      await syncAdmin("contacts");
      setDeleteConfirmOpen(false);
      setSelected(null);
    } catch {
      toast.error("Xóa thất bại");
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <EntityContainer
      header={<EntityHeader title="Yêu cầu liên hệ" />}
      pagination={
        <CursorPaginationBar
          entityLabel="yêu cầu liên hệ"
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
            <TableHead>Khách hàng</TableHead>
            <TableHead>SĐT</TableHead>
            <TableHead>Mẫu xe</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {list.isPending ? (
            <AdminTableSkeleton
              columns={[
                { skeletonClassName: "h-4 w-36 max-w-full" },
                { skeletonClassName: "h-4 w-28" },
                { skeletonClassName: "h-4 w-24" },
                { skeletonClassName: "h-6 w-16 rounded-full" },
                { skeletonClassName: "h-4 w-16" },
              ]}
            />
          ) : null}
          {!list.isPending && list.data && list.data.items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-muted-foreground">
                Chưa có yêu cầu tư vấn nào.
              </TableCell>
            </TableRow>
          ) : null}
          {!list.isPending && list.data
            ? list.data.items.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>{c.fullName}</TableCell>
                  <TableCell>{c.phone}</TableCell>
                  <TableCell>{c.interestedModelName ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={c.status === "new" ? "default" : "secondary"}>
                      {statusLabels[c.status] ?? c.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="link" onClick={() => setSelected(c)}>
                      Chi tiết
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            : null}
        </TableBody>
      </Table>

      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) {
            setSelected(null);
            setDeleteConfirmOpen(false);
          }
        }}
      >
        <DialogContent>
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.fullName}</DialogTitle>
              </DialogHeader>
              <p>SĐT: {selected.phone}</p>
              {selected.email ? <p>Email: {selected.email}</p> : null}
              <p>Mẫu xe: {selected.interestedModelName ?? "Chưa chọn"}</p>
              {selected.message && <p className="text-sm">{selected.message}</p>}
              <div className="flex flex-wrap gap-2 pt-4">
                <Button onClick={() => markStatus(selected.id, "read")}>
                  Đánh dấu đã đọc
                </Button>
                <Button
                  variant="outline"
                  onClick={() => markStatus(selected.id, "archived")}
                >
                  Lưu trữ
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  className="ml-auto"
                  onClick={() => setDeleteConfirmOpen(true)}
                >
                  Xóa
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa yêu cầu liên hệ này?</AlertDialogTitle>
            <AlertDialogDescription>
              {selected
                ? `Hành động không hoàn tác. Sẽ xóa vĩnh viễn liên hệ của «${selected.fullName}» (${selected.phone}).`
                : "Hành động không hoàn tác."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel type="button" disabled={deletePending}>
              Không
            </AlertDialogCancel>
            <AlertDialogAction
              type="button"
              disabled={deletePending || !selected}
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={(e) => {
                e.preventDefault();
                if (selected) void deleteContact(selected.id);
              }}
            >
              {deletePending ? "Đang xóa..." : "Xóa vĩnh viễn"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </EntityContainer>
  );
}