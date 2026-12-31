"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { EntityContainer } from "@/features/admin/components/entity-components";
import { PromoFormSkeleton } from "@/features/admin/components/promo-form-skeleton";
import { PromoPreviewModal } from "@/features/admin/components/promo-preview-modal";
import { PromoThemePicker } from "@/features/admin/components/promo-theme-picker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "cn";
import {
  AdminLabeledField,
  adminInputClass,
} from "@/features/admin/components/admin-labeled-field";
import { adminApi } from "@/features/admin/lib/admin-api";
import {
  defaultPromoFormValues,
  promoFormSchema,
  type PromoFormValues,
} from "@/features/shared/lib/form-schemas/promo";
import { DEFAULT_PROMO_THEME_ID } from "@/features/marketing/lib/promo-themes";
import { rhfAdminSubmitOptions } from "@/features/admin/lib/rhf-admin";
import { useAdminMutationSync } from "@/features/admin/hooks/use-admin-mutation-sync";

const adminSectionClass =
  "rounded-lg border border-[#e8edf3] bg-[#fcfcfd] p-4 md:p-5";

function PromoDisplayToggle({
  checked,
  onCheckedChange,
}: {
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label="Hiển thị ưu đãi"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors",
        checked ? "bg-primary" : "bg-[#c5cdd8]",
      )}
    >
      <span
        className={cn(
          "pointer-events-none absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform",
          checked && "translate-x-5",
        )}
      />
    </button>
  );
}

export function PromoForm() {
  const qc = useQueryClient();
  const syncAdmin = useAdminMutationSync();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "promo"],
    queryFn: () => adminApi.get("promo").json<PromoFormValues | null>(),
  });
  const [previewOpen, setPreviewOpen] = useState(false);

  const form = useForm<PromoFormValues>({
    resolver: zodResolver(promoFormSchema),
    defaultValues: defaultPromoFormValues,
  });

  useEffect(() => {
    if (data === null) {
      form.reset(defaultPromoFormValues);
    } else if (data) {
      form.reset({ ...data, themeId: data.themeId ?? DEFAULT_PROMO_THEME_ID });
    }
  }, [data, form]);

  const values = form.watch();
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(promo: PromoFormValues) {
    try {
      await adminApi.put("promo", { json: promo });
      toast.success("Đã cập nhật ưu đãi");
      await qc.invalidateQueries({ queryKey: ["admin", "promo"] });
      await syncAdmin();
      form.reset(promo);
    } catch {
      toast.error("Lưu thất bại");
    }
  }

  if (isLoading) return <PromoFormSkeleton />;
  if (isError) {
    return (
      <div role="alert" className="space-y-3 p-6">
        <p>Không tải được cấu hình ưu đãi. Vui lòng thử lại.</p>
        <Button type="button" onClick={() => void refetch()}>Thử lại</Button>
      </div>
    );
  }

  return (
    <EntityContainer
      variant="plain"
      header={
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-semibold md:text-xl">Banner ưu đãi</h1>
            <Badge variant={values.isActive ? "default" : "secondary"}>
              {values.isActive ? "Đang bật" : "Đang tắt"}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-lg border border-[#e8edf3] bg-[#fcfcfd] px-3 py-2">
              <PromoDisplayToggle
                checked={values.isActive}
                onCheckedChange={(isActive) =>
                  form.setValue("isActive", isActive, { shouldDirty: true })
                }
              />
              <span className="text-sm font-medium">Hiển thị ưu đãi</span>
            </div>
            <Button
              type="button"
              variant="outline"
              className="border-[#e8edf3] bg-white shadow-none"
              onClick={() => setPreviewOpen(true)}
            >
              <Eye className="size-4" />
              Xem trước
            </Button>
            <Button
              type="button"
              onClick={form.handleSubmit(onSubmit, rhfAdminSubmitOptions.onInvalid)}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Đang lưu…" : "Lưu thay đổi"}
            </Button>
          </div>
        </div>
      }
    >
      <form
        onSubmit={form.handleSubmit(onSubmit, rhfAdminSubmitOptions.onInvalid)}
        className="w-full space-y-6"
      >
        <section className={adminSectionClass}>
          <p className="mb-4 text-sm font-medium">Nội dung banner</p>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-4">
              <AdminLabeledField
                label="Nhãn ngày / thời gian"
                required
                error={errors.dateLabel?.message}
              >
                <Input
                  className={adminInputClass(Boolean(errors.dateLabel))}
                  placeholder="06–20.12.2026"
                  {...form.register("dateLabel")}
                />
              </AdminLabeledField>
              <AdminLabeledField
                label="Tiêu đề"
                required
                error={errors.title?.message}
              >
                <Input
                  className={adminInputClass(Boolean(errors.title))}
                  {...form.register("title")}
                />
              </AdminLabeledField>
              <AdminLabeledField
                label="Phụ đề"
                required
                error={errors.subtitle?.message}
              >
                <Input
                  className={adminInputClass(Boolean(errors.subtitle))}
                  {...form.register("subtitle")}
                />
              </AdminLabeledField>
            </div>
            <div className="space-y-4">
              <AdminLabeledField
                label="Chữ nút (CTA)"
                required
                error={errors.ctaLabel?.message}
              >
                <Input
                  className={adminInputClass(Boolean(errors.ctaLabel))}
                  {...form.register("ctaLabel")}
                />
              </AdminLabeledField>
              <AdminLabeledField
                label="Liên kết CTA"
                required
                error={errors.ctaHref?.message}
              >
                <Input
                  className={adminInputClass(Boolean(errors.ctaHref))}
                  placeholder="#lienhe"
                  {...form.register("ctaHref")}
                />
              </AdminLabeledField>
            </div>
          </div>
        </section>

        <section className={adminSectionClass}>
          <p className="text-sm font-medium">Chọn banner</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Theme VinFast hoặc banner có ảnh nền (bộ mẫu Avada).
          </p>
          <div className="mt-4">
            <PromoThemePicker
              value={values.themeId}
              onChange={(themeId) =>
                form.setValue("themeId", themeId, { shouldDirty: true })
              }
            />
          </div>
        </section>
      </form>

      <PromoPreviewModal
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        promo={values}
        isActive={values.isActive}
      />
    </EntityContainer>
  );
}