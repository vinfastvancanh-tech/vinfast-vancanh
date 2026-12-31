"use client";

import Image from "next/image";
import Link from "next/link";
import { ExternalLink, X } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { cn } from "cn";
import { toast } from "sonner";
import { VehiclePdpAdminNav } from "@/features/admin/components/vehicle-pdp-admin-nav";
import {
  EntityContainer,
  EntityHeader,
} from "@/features/admin/components/entity-components";
import { ScopeImageUpload } from "@/features/admin/components/scope-image-upload";
import { UnsavedChangesGuard } from "@/features/admin/components/unsaved-changes-guard";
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
import { Textarea } from "@/components/ui/textarea";
import {
  type VehicleColorVariant,
  resolveDefaultColorId,
} from "@/features/vehicles/lib/vehicle-colors";
import {
  getPaletteEntry,
  inferVehicleColorKey,
  type VehicleColorPaletteEntry,
} from "@/features/vehicles/lib/vehicle-color-palette";
import { adminApi } from "@/features/admin/lib/admin-api";
import {
  createVehicleFormSnapshot,
  vehicleSnapshotsEqual,
} from "@/features/vehicles/lib/vehicle-form-snapshot";

const adminSectionClass =
  "rounded-xl border border-[#e8edf3] bg-[#fcfcfd] p-4 md:p-6";
const adminDividerClass = "border-[#e8edf3]";

function FormSection({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn(adminSectionClass, className)}>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1">
          <h2 className="text-[13px] font-semibold tracking-tight text-[#1a2332]">
            {title}
          </h2>
          {description ? (
            <p className="text-sm leading-relaxed text-[#536278]">
              {description}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

function FieldGroup({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label className="text-[13px] font-medium text-[#1a2332]">{label}</Label>
      {children}
      {hint ? (
        <p className="text-xs leading-relaxed text-[#6b7a90]">{hint}</p>
      ) : null}
    </div>
  );
}

export type VehicleFormValues = {
  id?: string;
  name: string;
  slug?: string;
  category: string;
  priceWithBattery: string;
  priceRentBattery?: string | null;
  colorVariants: VehicleColorVariant[];
  defaultColorId?: string | null;
  vinfastSourceUrl?: string | null;
  specNote?: string | null;
  isPublished: boolean;
  sortOrder: number;
  catalogOnlyPriceLabel: boolean;
};

function slugifyClient(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function catalogColorLabel(
  vehicleName: string,
  colorKey: string,
  palette: VehicleColorPaletteEntry[],
) {
  if (!colorKey) return "—";
  const entry = getPaletteEntry(palette, colorKey);
  if (!entry) return vehicleName;
  return `VinFast ${vehicleName.trim()} màu ${entry.name}`;
}

function ensureVariantKeys(
  variant: VehicleColorVariant,
  palette: VehicleColorPaletteEntry[],
): VehicleColorVariant {
  const colorKey =
    variant.colorKey ??
    inferVehicleColorKey(palette, {
      colorKey: variant.colorKey,
      colorCode: variant.colorCode,
      label: variant.label,
      id: variant.id,
    }) ??
    palette[0]?.key ??
    "";
  const entry = getPaletteEntry(palette, colorKey);
  return {
    ...variant,
    colorKey: colorKey || undefined,
    colorCode: entry?.colorCode ?? variant.colorCode ?? "#9AA0A6",
  };
}

function nextUnusedColorKey(
  variants: VehicleColorVariant[],
  palette: VehicleColorPaletteEntry[],
): string {
  const used = new Set(
    variants
      .map((v) => ensureVariantKeys(v, palette).colorKey)
      .filter(Boolean),
  );
  const free = palette.find((p) => p.isActive !== false && !used.has(p.key));
  return free?.key ?? palette[0]?.key ?? "";
}

const emptyVehicle: VehicleFormValues = {
  name: "",
  category: "Phổ thông",
  priceWithBattery: "0",
  priceRentBattery: null,
  colorVariants: [] as VehicleColorVariant[],
  defaultColorId: null,
  vinfastSourceUrl: "",
  specNote: "",
  isPublished: false,
  sortOrder: 0,
  catalogOnlyPriceLabel: false,
};

function variantNeedsDeleteConfirm(variant: VehicleColorVariant) {
  return Boolean(variant.imageSrc?.trim() || variant.label?.trim());
}

function normalizeFormValues(
  input: VehicleFormValues,
  palette: VehicleColorPaletteEntry[],
): VehicleFormValues {
  const colorVariants = input.colorVariants.map((v) =>
    ensureVariantKeys(v, palette),
  );
  return {
    ...input,
    colorVariants,
    defaultColorId: resolveDefaultColorId(
      colorVariants,
      input.defaultColorId,
    ),
  };
}

export function VehicleForm({
  initial,
  palette,
}: {
  initial?: VehicleFormValues;
  palette: VehicleColorPaletteEntry[];
}) {
  const router = useRouter();
  const seeded = normalizeFormValues(initial ?? emptyVehicle, palette);
  const [values, setValues] = useState<VehicleFormValues>(seeded);
  const [baseline, setBaseline] = useState(() =>
    createVehicleFormSnapshot(seeded),
  );
  const [pending, setPending] = useState(false);
  const [deleteVariantIndex, setDeleteVariantIndex] = useState<number | null>(
    null,
  );

  const activeDefaultColorId = resolveDefaultColorId(
    values.colorVariants,
    values.defaultColorId,
  );

  const defaultPreviewImage = useMemo(() => {
    if (!activeDefaultColorId) return null;
    return (
      values.colorVariants.find((c) => c.id === activeDefaultColorId)
        ?.imageSrc ?? null
    );
  }, [activeDefaultColorId, values.colorVariants]);

  const currentSnapshot = useMemo(
    () => createVehicleFormSnapshot(values),
    [values],
  );
  const isDirty = !vehicleSnapshotsEqual(currentSnapshot, baseline);

  function removeVariantAt(index: number) {
    setValues((v) => {
      const removed = v.colorVariants[index];
      const colorVariants = v.colorVariants.filter((_, i) => i !== index);
      let defaultColorId = v.defaultColorId;
      if (removed && defaultColorId === removed.id) {
        defaultColorId = colorVariants[0]?.id ?? null;
      }
      return {
        ...v,
        colorVariants,
        defaultColorId: resolveDefaultColorId(colorVariants, defaultColorId),
      };
    });
  }

  function requestRemoveVariant(index: number) {
    const variant = values.colorVariants[index];
    if (!variant) return;
    if (variantNeedsDeleteConfirm(variant)) {
      setDeleteVariantIndex(index);
      return;
    }
    removeVariantAt(index);
  }

  function addColorRow() {
    const activePalette = palette.filter((p) => p.isActive !== false);
    if (values.colorVariants.length >= activePalette.length) {
      toast.error("Đã dùng hết màu trong bảng setting.");
      return;
    }
    const colorKey = nextUnusedColorKey(values.colorVariants, activePalette);
    const entry = getPaletteEntry(activePalette, colorKey);
    if (!entry) {
      toast.error("Thêm màu trong admin → Bảng màu xe.");
      return;
    }
    const id = `draft-${colorKey}-${values.colorVariants.length}`;
    const next: VehicleColorVariant = {
      id,
      label: catalogColorLabel(values.name || "Xe", colorKey, activePalette),
      imageSrc: "",
      sort: values.colorVariants.length,
      colorCode: entry.colorCode,
      colorKey,
    };
    setValues((v) => ({
      ...v,
      colorVariants: [...v.colorVariants, next],
      defaultColorId: v.defaultColorId ?? id,
    }));
  }

  function updateVariant(
    index: number,
    patch: Partial<VehicleColorVariant>,
  ) {
    setValues((v) => {
      let defaultColorId = v.defaultColorId;
      const colorVariants = v.colorVariants.map((row, i) => {
        if (i !== index) return row;
        const merged = { ...row, ...patch };
        if (patch.colorKey) {
          const entry = getPaletteEntry(palette, patch.colorKey);
          if (entry) {
            merged.colorKey = patch.colorKey;
            merged.colorCode = entry.colorCode;
            merged.label = catalogColorLabel(
              v.name || "Xe",
              patch.colorKey,
              palette,
            );
          }
        }
        return ensureVariantKeys(merged, palette);
      });
      return { ...v, colorVariants, defaultColorId };
    });
  }

  async function save() {
    setPending(true);
    try {
      const colorVariants = values.colorVariants.map((v, sort) =>
        ensureVariantKeys(
          {
            ...v,
            sort,
          },
          palette,
        ),
      );
      const keys = colorVariants.map((v) => v.colorKey);
      if (new Set(keys).size !== keys.length) {
        toast.error("Mỗi màu chỉ chọn một lần.");
        setPending(false);
        return;
      }
      if (colorVariants.some((v) => !v.imageSrc?.trim())) {
        toast.error("Mỗi màu cần có ảnh.");
        setPending(false);
        return;
      }
      const payload = {
        ...values,
        colorVariants: colorVariants.map((v) => ({
          colorKey: v.colorKey!,
          imageSrc: v.imageSrc.trim(),
          sort: v.sort,
        })),
        defaultColorId: resolveDefaultColorId(
          colorVariants,
          values.defaultColorId,
        ),
      };
      if (values.id) {
        await adminApi.patch(`vehicles/${values.id}`, { json: payload });
      } else {
        await adminApi.post("vehicles", { json: payload });
      }
      toast.success("Đã lưu");
      setBaseline(
        createVehicleFormSnapshot({
          ...values,
          colorVariants,
          defaultColorId: payload.defaultColorId,
        }),
      );
      router.push("/admin/vehicles");
      router.refresh();
    } catch {
      toast.error("Lưu thất bại");
    } finally {
      setPending(false);
    }
  }

  const previewSlug =
    values.slug?.trim() || slugifyClient(values.name || "xe") || "xe";

  const entityId = values.slug ?? values.id ?? previewSlug;
  const catalogPreviewHref = `/xe/${previewSlug}`;

  const deleteVariantLabel =
    deleteVariantIndex != null
      ? values.colorVariants[deleteVariantIndex]?.label
      : null;

  return (
    <UnsavedChangesGuard isDirty={isDirty} exitHref="/admin/vehicles">
      {(requestLeave) => (
    <EntityContainer
      variant="plain"
      header={
        <EntityHeader
          title={values.id ? "Sửa xe" : "Thêm xe"}
          titleAddon={
            values.id ? (
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  values.isPublished
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-neutral-200 text-neutral-700"
                }`}
              >
                {values.isPublished ? "Hiển thị" : "Không hiển thị"}
              </span>
            ) : undefined
          }
          trailing={
            values.id ? (
              <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                <span className="text-muted-foreground">Hiển thị</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={values.isPublished}
                  className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors ${
                    values.isPublished
                      ? "border-[#075bc7] bg-[#075bc7]"
                      : "border-[#cfd8e6] bg-[#e8edf3]"
                  }`}
                  onClick={() => {
                    if (values.isPublished) {
                      setValues((v) => ({ ...v, isPublished: false }));
                      return;
                    }
                    if (values.colorVariants.length === 0) {
                      toast.error("Thêm ít nhất một màu và ảnh trước khi bật hiển thị.");
                      return;
                    }
                    if (!values.name.trim()) {
                      toast.error("Nhập tên xe trước khi bật hiển thị.");
                      return;
                    }
                    setValues((v) => ({ ...v, isPublished: true }));
                  }}
                >
                  <span
                    className={`pointer-events-none absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left] ${
                      values.isPublished ? "left-[22px]" : "left-0.5"
                    }`}
                  />
                </button>
              </label>
            ) : undefined
          }
        />
      }
    >
      {values.id ? (
        <VehiclePdpAdminNav vehicleId={values.id} vehicleName={values.name} />
      ) : null}
      <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/vehicles"
          className="text-sm text-[#536278] transition-colors hover:text-[#1a2332]"
        >
          ← Danh sách xe
        </Link>
        {values.id ? (
          <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-[#536278]" asChild>
            <Link href={catalogPreviewHref} target="_blank" rel="noopener noreferrer">
              Xem catalog
              <ExternalLink className="size-3.5 opacity-70" />
            </Link>
          </Button>
        ) : null}
      </div>

      {palette.length === 0 ? (
        <p className="mb-4 rounded-lg border border-amber-200/80 bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
          Chưa load được bảng màu. Chạy{" "}
          <code className="font-mono text-[13px]">pnpm db:migrate</code> hoặc thêm màu tại{" "}
          <Link href="/admin/settings/vehicle-colors" className="font-medium underline underline-offset-2">
            Bảng màu xe
          </Link>
          .
        </p>
      ) : null}

      <div className="w-full space-y-5 pb-24">
        <FormSection
          title="Thông tin catalog"
          description="Tên và phân khúc hiển thị trên danh sách xe; giá dùng cho thẻ sản phẩm và khối tóm tắt PDP."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <FieldGroup label="Tên xe" className="sm:col-span-2">
              <Input
                value={values.name}
                onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
                placeholder="VD: VF 6"
                className="h-10 bg-white"
              />
            </FieldGroup>
            <FieldGroup label="Phân khúc">
              <Select
                value={values.category}
                onValueChange={(category) => setValues((v) => ({ ...v, category }))}
              >
                <SelectTrigger className="h-10 w-full bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Phổ thông">Phổ thông</SelectItem>
                  <SelectItem value="Trung cấp">Trung cấp</SelectItem>
                  <SelectItem value="Cao cấp">Cao cấp</SelectItem>
                </SelectContent>
              </Select>
            </FieldGroup>
            <div className="hidden sm:block" aria-hidden />
            <FieldGroup
              label="Giá kèm pin (triệu)"
              hint="Giá niêm yết khi khách mua kèm pin."
            >
              <Input
                value={values.priceWithBattery}
                onChange={(e) =>
                  setValues((v) => ({ ...v, priceWithBattery: e.target.value }))
                }
                inputMode="decimal"
                className="h-10 bg-white"
              />
            </FieldGroup>
            <FieldGroup
              label="Giá thuê pin (triệu)"
              hint="Để trống nếu không áp dụng gói thuê pin."
            >
              <Input
                value={values.priceRentBattery ?? ""}
                onChange={(e) =>
                  setValues((v) => ({
                    ...v,
                    priceRentBattery: e.target.value || null,
                  }))
                }
                inputMode="decimal"
                className="h-10 bg-white"
              />
            </FieldGroup>
          </div>
        </FormSection>

        <FormSection
          title="Ảnh theo màu"
          description="Mỗi màu một ảnh render. Tên hiển thị do hệ thống ghép từ tên xe và bảng màu."
          action={
            <Button type="button" variant="outline" size="sm" onClick={addColorRow}>
              Thêm màu
            </Button>
          }
        >
          {values.colorVariants.length === 0 ? (
            <div
              className="rounded-lg border border-dashed border-[#cfd8e6] bg-white/80 px-4 py-10 text-center"
            >
              <p className="text-sm text-[#536278]">
                Chưa có màu nào. Bấm <strong className="font-medium text-[#1a2332]">Thêm màu</strong> để bắt đầu.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_240px]">
              <div className="space-y-3">
                {values.colorVariants.map((variant, index) => (
                  <div
                    key={`${variant.id}-${index}`}
                    className="relative rounded-lg border border-[#e8edf3] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
                  >
                    <div className="mb-4 flex items-center justify-between gap-2 pr-8">
                      <span className="text-xs font-medium uppercase tracking-wide text-[#6b7a90]">
                        Màu {index + 1}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute top-3 right-2 size-8 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => requestRemoveVariant(index)}
                        aria-label="Xóa màu"
                      >
                        <X className="size-4" />
                      </Button>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 sm:items-stretch">
                      <FieldGroup
                        label="Màu"
                        hint={
                          <>
                            Hiển thị:{" "}
                            <span className="text-[#536278]">
                              {catalogColorLabel(
                                values.name || "Xe",
                                variant.colorKey ?? "",
                                palette,
                              )}
                            </span>
                          </>
                        }
                      >
                        <Select
                          value={variant.colorKey ?? undefined}
                          onValueChange={(colorKey) =>
                            updateVariant(index, { colorKey })
                          }
                        >
                          <SelectTrigger className="h-10 bg-[#fcfcfd]">
                            <SelectValue placeholder="Chọn màu" />
                          </SelectTrigger>
                          <SelectContent>
                            {palette
                              .filter((p) => p.isActive !== false)
                              .map((p) => {
                                const taken = values.colorVariants.some(
                                  (row, i) => i !== index && row.colorKey === p.key,
                                );
                                return (
                                  <SelectItem
                                    key={p.key}
                                    value={p.key}
                                    disabled={taken}
                                  >
                                    <span className="inline-flex items-center gap-2">
                                      <span
                                        className="inline-block size-4 rounded-full border border-black/10"
                                        style={{ backgroundColor: p.colorCode }}
                                      />
                                      {p.name}
                                    </span>
                                  </SelectItem>
                                );
                              })}
                          </SelectContent>
                        </Select>
                      </FieldGroup>
                      <ScopeImageUpload
                        scope="vehicles"
                        entityId={entityId}
                        label="Ảnh"
                        value={variant.imageSrc || null}
                        onChange={(url) => updateVariant(index, { imageSrc: url })}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <aside className="lg:sticky lg:top-4 lg:self-start">
                <div className="space-y-4 rounded-lg border border-[#e8edf3] bg-white p-4">
                  <FieldGroup
                    label="Màu mặc định"
                    hint="Dùng cho thẻ catalog và ảnh khi mở trang PDP."
                  >
                    <Select
                      value={activeDefaultColorId ?? undefined}
                      onValueChange={(defaultColorId) =>
                        setValues((v) => ({ ...v, defaultColorId }))
                      }
                    >
                      <SelectTrigger className="h-10 bg-[#fcfcfd]">
                        <SelectValue placeholder="Chọn màu" />
                      </SelectTrigger>
                      <SelectContent>
                        {values.colorVariants.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FieldGroup>
                  {defaultPreviewImage ? (
                    <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-[#e8edf3] bg-[#f2f5fa]">
                      <Image
                        src={defaultPreviewImage}
                        alt=""
                        fill
                        className="object-contain p-1"
                        unoptimized
                      />
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed text-[#6b7a90]">
                      Chọn màu mặc định và upload ảnh tương ứng ở các dòng bên trái.
                    </p>
                  )}
                </div>
              </aside>
            </div>
          )}
        </FormSection>

        <FormSection
          title="Tham chiếu & ghi chú"
          description="Liên kết nguồn VinFast và ghi chú nội bộ cho thông số (nếu có)."
        >
          <div className="grid gap-5">
            <FieldGroup label="Link VinFast">
              <Input
                value={values.vinfastSourceUrl ?? ""}
                onChange={(e) =>
                  setValues((v) => ({ ...v, vinfastSourceUrl: e.target.value }))
                }
                placeholder="https://"
                className="h-10 bg-white"
              />
            </FieldGroup>
            <FieldGroup label="Ghi chú thông số">
              <Textarea
                value={values.specNote ?? ""}
                onChange={(e) =>
                  setValues((v) => ({ ...v, specNote: e.target.value }))
                }
                rows={4}
                className="min-h-[100px] resize-y bg-white"
              />
            </FieldGroup>
          </div>
        </FormSection>
      </div>

      <div
        className={cn(
          "sticky bottom-0 z-20 -mx-4 mt-2 flex flex-wrap items-center justify-between gap-3 border-t bg-white/90 px-4 py-3 backdrop-blur-sm md:-mx-5 md:px-5",
          adminDividerClass,
        )}
      >
        <p className="text-xs text-[#6b7a90]">
          {isDirty ? "Có thay đổi chưa lưu" : "Đã đồng bộ với bản lưu gần nhất"}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => requestLeave()}
          >
            Huỷ
          </Button>
          <Button type="button" onClick={save} disabled={pending}>
            {pending ? "Đang lưu…" : "Lưu"}
          </Button>
        </div>
      </div>

      <AlertDialog
        open={deleteVariantIndex !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteVariantIndex(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa màu này?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteVariantLabel
                ? `${deleteVariantLabel} sẽ bị xóa khỏi danh sách màu. Thao tác này chỉ có hiệu lực sau khi bạn bấm Lưu.`
                : "Màu này sẽ bị xóa khỏi danh sách. Thao tác này chỉ có hiệu lực sau khi bạn bấm Lưu."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel type="button">Không</AlertDialogCancel>
            <AlertDialogAction
              type="button"
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (deleteVariantIndex != null) {
                  removeVariantAt(deleteVariantIndex);
                }
                setDeleteVariantIndex(null);
              }}
            >
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </EntityContainer>
      )}
    </UnsavedChangesGuard>
  );
}