"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { cn } from "cn";
import { toast } from "sonner";
import { VehiclePdpAdminNav } from "@/features/admin/components/vehicle-pdp-admin-nav";
import {
  AdminFormEmptyState,
  AdminItemDeleteButton,
  VehicleEditFormFooter,
  vehicleEditFooterButtonClass,
  vehicleEditMainColumnClass,
  adminFieldInputClass,
  adminListCardClass,
  FieldGroup,
  FormSection,
  VehicleEditPageHeader,
  VehiclePublishStatusBadge,
  VehiclePublishToggleRemote,
  adminInputClass,
} from "@/features/admin/components/vehicle-admin-form-ui";
import { vehicleCatalogFormSchema } from "@/features/shared/lib/form-schemas/vehicle-catalog";
import { rhfAdminSubmitOptions } from "@/features/admin/lib/rhf-admin";
import { EntityContainer } from "@/features/admin/components/entity-components";
import { ScopeImageUpload } from "@/features/admin/components/scope-image-upload";
import { useHydratedTabDraft } from "@/features/admin/components/vehicle-edit-draft";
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
import { vehiclePdpPath } from "@/features/vehicles/lib/vehicle-detail-link";
import { useAdminMutationSync } from "@/features/admin/hooks/use-admin-mutation-sync";

export type VehicleFormValues = {
  id?: string;
  name: string;
  slug?: string;
  category: string;
  priceWithBattery: string;
  priceRentBattery?: string | null;
  colorVariants: VehicleColorVariant[];
  defaultColorId?: string | null;
  /** Ảnh banner: thẻ catalog + hero PDP (cột `hero_image_src`). */
  heroImageSrc?: string | null;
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
  heroImageSrc: "",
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
  const syncAdmin = useAdminMutationSync();
  const seeded = normalizeFormValues(initial ?? emptyVehicle, palette);
  const [catalogDraft, setCatalogDraft] = useHydratedTabDraft("catalog", () => ({
    values: seeded,
    baseline: createVehicleFormSnapshot(seeded),
  }));
  const baseline = catalogDraft.baseline;
  const setBaseline = useCallback(
    (
      action: React.SetStateAction<
        ReturnType<typeof createVehicleFormSnapshot>
      >,
    ) => {
      setCatalogDraft((current) => ({
        ...current,
        baseline:
          typeof action === "function" ? action(current.baseline) : action,
      }));
    },
    [setCatalogDraft],
  );

  const form = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleCatalogFormSchema),
    defaultValues: catalogDraft.values,
  });

  const patchValues = useCallback(
    (action: React.SetStateAction<VehicleFormValues>) => {
      const current = form.getValues();
      const next =
        typeof action === "function" ? action(current) : action;
      form.reset(next, { keepDirty: true });
    },
    [form],
  );

  useEffect(() => {
    const sub = form.watch((nextValues) => {
      setCatalogDraft((current) => ({
        ...current,
        values: nextValues as VehicleFormValues,
      }));
    });
    return () => sub.unsubscribe();
  }, [form, setCatalogDraft]);

  const values = form.watch();
  const fieldErrors = form.formState.errors;
  const colorVariantsMessage =
    typeof fieldErrors.colorVariants?.message === "string"
      ? fieldErrors.colorVariants.message
      : undefined;

  const [pending, setPending] = useState(false);
  const [deleteVariantIndex, setDeleteVariantIndex] = useState<number | null>(
    null,
  );

  const activeDefaultColorId = resolveDefaultColorId(
    values.colorVariants,
    values.defaultColorId,
  );

  const activeDefaultVariant = useMemo(() => {
    if (!activeDefaultColorId) return null;
    return (
      values.colorVariants.find((c) => c.id === activeDefaultColorId) ?? null
    );
  }, [activeDefaultColorId, values.colorVariants]);

  const currentSnapshot = useMemo(
    () => createVehicleFormSnapshot(values),
    [values],
  );
  const isDirty = !vehicleSnapshotsEqual(currentSnapshot, baseline);

  function removeVariantAt(index: number) {
    patchValues((v) => {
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
      form.setError("colorVariants", {
        message: "Đã dùng hết màu trong bảng setting.",
      });
      rhfAdminSubmitOptions.onInvalid();
      return;
    }
    const colorKey = nextUnusedColorKey(values.colorVariants, activePalette);
    const entry = getPaletteEntry(activePalette, colorKey);
    if (!entry) {
      form.setError("colorVariants", {
        message: "Chưa có màu trong bảng. Thêm tại Cài đặt → Bảng màu xe.",
      });
      rhfAdminSubmitOptions.onInvalid();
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
    patchValues((v) => ({
      ...v,
      colorVariants: [...v.colorVariants, next],
      defaultColorId: v.defaultColorId ?? id,
    }));
  }

  function updateVariant(
    index: number,
    patch: Partial<VehicleColorVariant>,
  ) {
    patchValues((v) => {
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

  async function onSubmit(formValues: VehicleFormValues) {
    setPending(true);
    try {
      const colorVariants = formValues.colorVariants.map((v, sort) =>
        ensureVariantKeys(
          {
            ...v,
            sort,
          },
          palette,
        ),
      );
      const heroImageSrc = formValues.heroImageSrc?.trim() ?? "";
      const payload = {
        ...formValues,
        colorVariants: colorVariants.map((v) => ({
          colorKey: v.colorKey!,
          imageSrc: v.imageSrc.trim(),
          sort: v.sort,
        })),
        defaultColorId: resolveDefaultColorId(
          colorVariants,
          formValues.defaultColorId,
        ),
        heroImageSrc,
      };
      if (formValues.id) {
        await adminApi.patch(`vehicles/${formValues.id}`, { json: payload });
      } else {
        await adminApi.post("vehicles", { json: payload });
      }
      toast.success("Đã lưu");
      const savedValues = {
        ...formValues,
        colorVariants,
        defaultColorId: payload.defaultColorId,
      };
      form.reset(savedValues);
      setBaseline(createVehicleFormSnapshot(savedValues));
      await syncAdmin("vehicles");
      router.push("/admin/vehicles");
    } catch {
      toast.error("Lưu thất bại");
    } finally {
      setPending(false);
    }
  }

  const submitCatalog = form.handleSubmit(
    onSubmit,
    rhfAdminSubmitOptions.onInvalid,
  );

  const previewSlug =
    values.slug?.trim() || slugifyClient(values.name || "xe") || "xe";

  const entityId = values.slug ?? values.id ?? previewSlug;
  const catalogPreviewHref = vehiclePdpPath(previewSlug);
  const vinfastLinkDraft = (values.vinfastSourceUrl ?? "").trim();

  const deleteVariantLabel =
    deleteVariantIndex != null
      ? values.colorVariants[deleteVariantIndex]?.label
      : null;

  const publishControl = values.id ? (
    <VehiclePublishToggleRemote
      vehicleId={values.id}
      isPublished={values.isPublished}
      onPublishedChange={(next) => {
        patchValues((v) => ({ ...v, isPublished: next }));
        setBaseline((prev) => ({ ...prev, isPublished: next }));
      }}
    />
  ) : null;

  const headerTitle = values.id
    ? `Sửa thông tin xe — ${values.name.trim() || "Xe"}`
    : "Thêm xe";

  return (
    <UnsavedChangesGuard
      isDirty={isDirty}
      exitHref="/admin/vehicles"
      allowedPathPrefix={`/admin/vehicles/${values.id}`}
    >
      {(requestLeave) => (
    <EntityContainer
      variant="plain"
      fillViewport
      header={
        <VehicleEditPageHeader
          title={headerTitle}
          titleAddon={
            values.id ? (
              <VehiclePublishStatusBadge isPublished={values.isPublished} />
            ) : undefined
          }
          publishControl={publishControl}
          previewHref={values.id ? catalogPreviewHref : undefined}
        />
      }
    >
      <div className={vehicleEditMainColumnClass}>
      {values.id ? (
        <VehiclePdpAdminNav vehicleId={values.id} vehicleName={values.name} />
      ) : null}

      {palette.length === 0 ? (
        <p className="mb-3 shrink-0 rounded-lg border border-amber-200/80 bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
          Chưa load được bảng màu. Chạy{" "}
          <code className="font-mono text-[13px]">pnpm db:migrate</code> hoặc thêm màu tại{" "}
          <Link href="/admin/settings/vehicle-colors" className="font-medium underline underline-offset-2">
            Bảng màu xe
          </Link>
          .
        </p>
      ) : null}

      <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="space-y-3">
        <FormSection
          title="Thông tin catalog"
          description="Tên và phân khúc hiển thị trên danh sách xe; giá dùng cho thẻ sản phẩm và khối tóm tắt PDP."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <FieldGroup
              label="Tên xe"
              className="sm:col-span-2"
              required
              error={fieldErrors.name?.message}
            >
              <Input
                placeholder="VD: VF 6"
                className={adminInputClass(Boolean(fieldErrors.name))}
                {...form.register("name")}
              />
            </FieldGroup>
            <FieldGroup label="Phân khúc" controlId="vehicle-category">
              <Select
                value={values.category}
                onValueChange={(category) =>
                  form.setValue("category", category, { shouldDirty: true })
                }
              >
                <SelectTrigger
                  id="vehicle-category"
                  className="h-10 w-full bg-white"
                >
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
                inputMode="decimal"
                className={adminFieldInputClass}
                {...form.register("priceWithBattery")}
              />
            </FieldGroup>
            <FieldGroup
              label="Giá thuê pin (triệu)"
              hint="Để trống nếu không áp dụng gói thuê pin."
            >
              <Input
                inputMode="decimal"
                className={adminFieldInputClass}
                value={values.priceRentBattery ?? ""}
                onChange={(e) =>
                  form.setValue(
                    "priceRentBattery",
                    e.target.value || null,
                    { shouldDirty: true },
                  )
                }
              />
            </FieldGroup>
          </div>
        </FormSection>

        <FormSection title="Banner & màu mặc định">
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <div>
              <ScopeImageUpload
                mediaType="vehicle_hero"
                label="Ảnh banner"
                required
                error={fieldErrors.heroImageSrc?.message}
                value={values.heroImageSrc?.trim() || null}
                onChange={(url) =>
                  form.setValue("heroImageSrc", url, { shouldDirty: true })
                }
              />
            </div>
            <div className="space-y-2">
              <FieldGroup label="Màu mặc định" controlId="vehicle-default-color">
                <Select
                  value={activeDefaultColorId ?? undefined}
                  onValueChange={(defaultColorId) =>
                    form.setValue("defaultColorId", defaultColorId, {
                      shouldDirty: true,
                    })
                  }
                >
                  <SelectTrigger
                    id="vehicle-default-color"
                    className="h-10 bg-white"
                    disabled={values.colorVariants.length === 0}
                  >
                    <SelectValue
                      placeholder={
                        values.colorVariants.length === 0
                          ? "Thêm màu bên dưới trước"
                          : "Chọn màu"
                      }
                    />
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
              {activeDefaultVariant ? (
                <p className="flex items-center gap-2 text-xs text-[#536278]">
                  <span
                    className="inline-block size-4 rounded-full border border-black/10"
                    style={{
                      backgroundColor: activeDefaultVariant.colorCode,
                    }}
                    aria-hidden
                  />
                  {catalogColorLabel(
                    values.name || "Xe",
                    activeDefaultVariant.colorKey ?? "",
                    palette,
                  )}
                </p>
              ) : null}
            </div>
          </div>
        </FormSection>

        <FormSection
          title="Ảnh theo màu"
          error={colorVariantsMessage}
          action={
            <Button type="button" variant="outline" size="sm" onClick={addColorRow}>
              Thêm màu
            </Button>
          }
        >
          {values.colorVariants.length === 0 ? (
            <AdminFormEmptyState>
              Chưa có màu nào. Bấm{" "}
              <strong className="font-medium text-[#1a2332]">Thêm màu</strong> để
              bắt đầu.
            </AdminFormEmptyState>
          ) : (
            <div className="space-y-3">
                {values.colorVariants.map((variant, index) => (
                  <div
                    key={`${variant.id}-${index}`}
                    className={adminListCardClass}
                  >
                    <AdminItemDeleteButton
                      label="Xóa màu"
                      onClick={() => requestRemoveVariant(index)}
                    />
                    <div className="mb-3">
                      <span className="text-xs font-medium uppercase tracking-wide text-[#6b7a90]">
                        Màu {index + 1}
                      </span>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 sm:items-stretch">
                      <FieldGroup
                        label="Màu"
                        required
                        error={
                          fieldErrors.colorVariants?.[index]?.colorKey?.message
                        }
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
                          <SelectTrigger
                            id={`vehicle-color-key-${index}`}
                            aria-label={`Màu ảnh ${index + 1}`}
                            className={cn(
                              "h-10 bg-[#fcfcfd]",
                              fieldErrors.colorVariants?.[index]?.colorKey &&
                                "border-destructive",
                            )}
                          >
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
                        mediaType="vehicle_color"
                        label="Ảnh"
                        required
                        error={
                          fieldErrors.colorVariants?.[index]?.imageSrc?.message
                        }
                        value={variant.imageSrc || null}
                        onChange={(url) => updateVariant(index, { imageSrc: url })}
                      />
                    </div>
                  </div>
                ))}
            </div>
          )}
        </FormSection>

        <FormSection title="Tham chiếu & ghi chú">
          <div className="grid gap-5">
            <FieldGroup
              label="Link VinFast"
              hint={
                vinfastLinkDraft
                  ? `Đang dùng link tùy chỉnh. Xóa hết ô trên rồi Lưu để dùng trang chi tiết mặc định: ${catalogPreviewHref}`
                  : `Để trống khi Lưu sẽ tự gán ${catalogPreviewHref} — khách mở trang chi tiết xe trên web đại lý (nút «Xem chi tiết» trong catalog). Có thể thay bằng URL vinfastauto.com nếu cần.`
              }
            >
              <Input
                placeholder={`${catalogPreviewHref} hoặc https://vinfastauto.com/...`}
                className={adminFieldInputClass}
                {...form.register("vinfastSourceUrl")}
              />
            </FieldGroup>
            <FieldGroup label="Ghi chú thông số">
              <Textarea
                rows={4}
                className="min-h-[100px] resize-y bg-white"
                {...form.register("specNote")}
              />
            </FieldGroup>
          </div>
        </FormSection>
      </div>
        </div>

      <VehicleEditFormFooter
        statusText={
          isDirty
            ? "Có thay đổi chưa lưu"
            : "Đã đồng bộ với bản lưu gần nhất"
        }
        onCancel={() => requestLeave()}
      >
        <Button
          type="button"
          size="sm"
          className={vehicleEditFooterButtonClass}
          onClick={submitCatalog}
          disabled={pending}
        >
          {pending ? "Đang lưu…" : "Lưu"}
        </Button>
      </VehicleEditFormFooter>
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