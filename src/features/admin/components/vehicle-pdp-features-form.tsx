"use client";

import { GripVertical, Plus } from "lucide-react";
import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type SetStateAction,
} from "react";
import { useHydratedTabDraft } from "@/features/admin/components/vehicle-edit-draft";
import { toast } from "sonner";
import { cn } from "cn";
import { ScopeImageUpload } from "@/features/admin/components/scope-image-upload";
import {
  adminFieldInputClass,
  adminListCardClass,
  AdminFormEmptyState,
  AdminItemDeleteButton,
  FieldGroup,
  FormSection,
  VehicleEditTabShell,
  vehicleEditFooterButtonClass,
  adminInputClass,
} from "@/features/admin/components/vehicle-admin-form-ui";
import {
  clearAdminFieldError,
  scrollToFirstAdminFieldError,
  type AdminFieldErrors,
} from "@/features/admin/lib/admin-form-field-errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdminConfirm } from "@/features/admin/hooks/use-admin-confirm";
import { useAdminMutationSync } from "@/features/admin/hooks/use-admin-mutation-sync";
import { adminApi } from "@/features/admin/lib/admin-api";
import type {
  PdpFeatureInfoItemMock,
  PdpFeaturesPreset,
} from "@/features/vehicles/lib/vehicle-pdp-features-presets";
import {
  PDP_FEATURES_MAX_HIGHLIGHTS,
  PDP_FEATURES_MAX_ITEMS,
} from "@/features/vehicles/lib/vehicle-pdp-admin-limits";
import { PDP_ICON_SRC_BY_KEY } from "@/features/vehicles/lib/vehicle-pdp-icons";

const ICON_KEYS = Object.keys(PDP_ICON_SRC_BY_KEY);
const DND_FEATURE_ITEM = "application/x-vf-feature-item";

function reorderItems(
  list: PdpFeatureInfoItemMock[],
  from: number,
  to: number,
): PdpFeatureInfoItemMock[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved!);
  return next;
}

function newItem(): PdpFeatureInfoItemMock {
  return {
    id: crypto.randomUUID(),
    iconKey: ICON_KEYS[0] ?? "icon-lightning",
    title: "",
    description: "",
    sortOrder: 0,
    isHighlighted: false,
  };
}

function ItemDragRail({
  label,
  onDragStart,
  onDragEnd,
}: {
  label: string;
  onDragStart: (event: DragEvent<HTMLButtonElement>) => void;
  onDragEnd: () => void;
}) {
  return (
    <button
      type="button"
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className="inline-flex size-8 shrink-0 cursor-grab items-center justify-center rounded-md text-[#536278] hover:bg-[#eef2f7] active:cursor-grabbing"
      aria-label={label}
    >
      <GripVertical className="size-4" strokeWidth={2.25} aria-hidden />
    </button>
  );
}

function AutoResizeTextarea({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.max(40, el.scrollHeight)}px`;
  }, [value]);
  return (
    <Textarea
      ref={ref}
      rows={1}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "min-h-10 resize-none overflow-hidden bg-white py-2 leading-normal",
        className,
      )}
    />
  );
}

type VehiclePdpFeaturesFormProps = {
  vehicleId: string;
  vehicleName: string;
  vehicleSlug: string;
  isPublished: boolean;
  initialFeatures: PdpFeaturesPreset;
  dbReady: boolean;
};

export function VehiclePdpFeaturesForm({
  vehicleId,
  vehicleName,
  vehicleSlug,
  isPublished,
  initialFeatures,
  dbReady,
}: VehiclePdpFeaturesFormProps) {
  const [draft, setDraft] = useHydratedTabDraft("pdp-features", () => ({
    features: initialFeatures,
    savedFingerprint: JSON.stringify(initialFeatures),
  }));
  const { features, savedFingerprint } = draft;
  const setFeatures = useCallback(
    (action: SetStateAction<PdpFeaturesPreset>) => {
      setDraft((current) => ({
        ...current,
        features:
          typeof action === "function" ? action(current.features) : action,
      }));
    },
    [setDraft],
  );
  const [pending, setPending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<AdminFieldErrors>({});
  const [dragItemIndex, setDragItemIndex] = useState<number | null>(null);
  const [dropItemIndex, setDropItemIndex] = useState<number | null>(null);
  const { ask, confirmDialog } = useAdminConfirm();
  const syncAdmin = useAdminMutationSync();
  const previewHref = `/xe/${vehicleSlug}#pdp-features`;
  const isDirty = JSON.stringify(features) !== savedFingerprint;
  const highlightCount = useMemo(
    () => features.infoItems.filter((i) => i.isHighlighted).length,
    [features.infoItems],
  );
  const canAddItem = features.infoItems.length < PDP_FEATURES_MAX_ITEMS;

  const normalizedForSave = useMemo(() => {
    const items = features.infoItems
      .filter((i) => i.title.trim() && i.description.trim())
      .map((item, index) => ({
        ...item,
        sortOrder: index,
        title: item.title.trim(),
        description: item.description.trim(),
      }));
    return {
      sectionLabel: features.sectionLabel.trim(),
      headline: features.headline.trim(),
      stageImageDesktopSrc: features.stageImageDesktopSrc.trim(),
      stageImageMobileSrc: features.stageImageMobileSrc.trim(),
      infoItems: items,
    };
  }, [features]);

  const addItem = useCallback(() => {
    setFeatures((f) => {
      if (f.infoItems.length >= PDP_FEATURES_MAX_ITEMS) return f;
      return { ...f, infoItems: [...f.infoItems, newItem()] };
    });
  }, []);

  function moveItem(from: number, to: number) {
    setFeatures((f) => ({ ...f, infoItems: reorderItems(f.infoItems, from, to) }));
  }

  function validateForm(): boolean {
    const next: AdminFieldErrors = {};
    const stageSrc =
      features.stageImageMobileSrc.trim() ||
      features.stageImageDesktopSrc.trim();
    if (!features.headline.trim()) {
      next.headline = "Nhập tiêu đề chính.";
    }
    if (!features.sectionLabel.trim()) {
      next.sectionLabel = "Nhập tiêu đề phụ.";
    }
    if (!stageSrc) {
      next.stageImage = "Tải ảnh xe giữa stage.";
    }
    if (normalizedForSave.infoItems.length > PDP_FEATURES_MAX_ITEMS) {
      next._items = `Tối đa ${PDP_FEATURES_MAX_ITEMS} mục hợp lệ.`;
    }
    const hl = normalizedForSave.infoItems.filter((i) => i.isHighlighted);
    if (hl.length > PDP_FEATURES_MAX_HIGHLIGHTS) {
      next._items = `Tối đa ${PDP_FEATURES_MAX_HIGHLIGHTS} mục nổi bật.`;
    }
    const nonHighlight = normalizedForSave.infoItems.filter(
      (i) => !i.isHighlighted,
    );
    if (nonHighlight.length === 0) {
      next._items =
        next._items ??
        "Cần ít nhất một mục (tiêu đề + mô tả) không đánh dấu nổi bật.";
    }
    features.infoItems.forEach((item, index) => {
      const hasTitle = Boolean(item.title.trim());
      const hasDesc = Boolean(item.description.trim());
      if (!hasTitle && !hasDesc) return;
      if (!hasTitle) {
        next[`item-${index}-title`] = "Nhập tiêu đề.";
      }
      if (!hasDesc) {
        next[`item-${index}-description`] = "Nhập mô tả.";
      }
    });
    setFieldErrors(next);
    if (Object.keys(next).length > 0) {
      queueMicrotask(() => scrollToFirstAdminFieldError());
      return false;
    }
    return true;
  }

  async function save() {
    if (!dbReady) {
      toast.error("Chạy pnpm db:migrate trước khi lưu.");
      return;
    }
    if (!validateForm()) return;
    const stageUrl =
      normalizedForSave.stageImageMobileSrc ||
      normalizedForSave.stageImageDesktopSrc;
    const payload = {
      ...normalizedForSave,
      stageImageDesktopSrc: stageUrl,
      stageImageMobileSrc: stageUrl,
    };
    setPending(true);
    try {
      await adminApi.put(`vehicles/${vehicleId}/pdp-features`, {
        json: payload,
      });
      setDraft({
        features: normalizedForSave,
        savedFingerprint: JSON.stringify(normalizedForSave),
      });
      setFieldErrors({});
      await syncAdmin();
      toast.success("Đã lưu tính năng PDP.");
    } catch {
      toast.error("Không lưu được. Kiểm tra dữ liệu và thử lại.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
    <VehicleEditTabShell
      vehicleId={vehicleId}
      vehicleName={vehicleName}
      isPublished={isPublished}
      previewHref={previewHref}
      dbReady={dbReady}
      isDirty={isDirty}
      footer={
        <Button
          type="button"
          size="sm"
          className={vehicleEditFooterButtonClass}
          onClick={save}
          disabled={pending}
        >
          {pending ? "Đang lưu…" : "Lưu"}
        </Button>
      }
    >
      <FormSection>
        <div className="grid gap-5 sm:grid-cols-2">
          <FieldGroup
            label="Tiêu đề chính"
            required
            error={fieldErrors.headline}
          >
            <Input
              value={features.headline}
              onChange={(e) => {
                setFeatures((f) => ({ ...f, headline: e.target.value }));
                setFieldErrors((err) => clearAdminFieldError(err, "headline"));
              }}
              className={adminInputClass(Boolean(fieldErrors.headline))}
            />
          </FieldGroup>
          <FieldGroup
            label="Tiêu đề phụ"
            required
            error={fieldErrors.sectionLabel}
          >
            <Input
              value={features.sectionLabel}
              onChange={(e) => {
                setFeatures((f) => ({ ...f, sectionLabel: e.target.value }));
                setFieldErrors((err) =>
                  clearAdminFieldError(err, "sectionLabel"),
                );
              }}
              className={adminInputClass(Boolean(fieldErrors.sectionLabel))}
            />
          </FieldGroup>
        </div>
        <div className="mt-5">
          <ScopeImageUpload
            mediaType="vehicle_pdp_features"
            label="Ảnh xe giữa stage"
            previewSize="large"
            required
            error={fieldErrors.stageImage}
            value={
              features.stageImageMobileSrc ||
              features.stageImageDesktopSrc ||
              null
            }
            onChange={(url) => {
              setFeatures((f) => ({
                ...f,
                stageImageDesktopSrc: url,
                stageImageMobileSrc: url,
              }));
              setFieldErrors((err) => clearAdminFieldError(err, "stageImage"));
            }}
          />
        </div>
      </FormSection>

      <FormSection
        title="Danh sách mục"
        error={fieldErrors._items}
        action={
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!canAddItem}
            onClick={addItem}
          >
            <Plus className="mr-1 size-4" />
            Thêm mục
          </Button>
        }
      >
        {features.infoItems.length === 0 ? (
          <AdminFormEmptyState>Chưa có mục.</AdminFormEmptyState>
        ) : (
          <div className="space-y-3">
            {features.infoItems.map((item, index) => (
              <div
                key={item.id}
                className={cn(
                  "flex overflow-hidden rounded-lg border border-[#e8edf3] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]",
                  dropItemIndex === index && dragItemIndex !== null
                    ? "ring-2 ring-[#075bc7]/30"
                    : null,
                )}
                onDragOver={(e) => {
                  if (e.dataTransfer.types.includes(DND_FEATURE_ITEM)) {
                    e.preventDefault();
                    setDropItemIndex(index);
                  }
                }}
                onDragLeave={() => {
                  if (dropItemIndex === index) setDropItemIndex(null);
                }}
                onDrop={(e) => {
                  const raw = e.dataTransfer.getData(DND_FEATURE_ITEM);
                  if (raw === "") return;
                  e.preventDefault();
                  const from = Number(raw);
                  if (!Number.isNaN(from)) moveItem(from, index);
                  setDragItemIndex(null);
                  setDropItemIndex(null);
                }}
              >
                <aside className="flex w-12 shrink-0 items-center justify-center self-stretch border-r border-[#e8edf3] bg-[#f8fafc] px-1">
                  <ItemDragRail
                    label={`Kéo để đổi thứ tự mục ${index + 1}`}
                    onDragStart={(e) => {
                      e.dataTransfer.setData(DND_FEATURE_ITEM, String(index));
                      e.dataTransfer.effectAllowed = "move";
                      setDragItemIndex(index);
                    }}
                    onDragEnd={() => {
                      setDragItemIndex(null);
                      setDropItemIndex(null);
                    }}
                  />
                </aside>
                <div
                  className={cn(
                    adminListCardClass,
                    "flex-1 rounded-none border-0 shadow-none",
                  )}
                >
                  <AdminItemDeleteButton
                label="Xóa mục"
                onClick={() =>
                  ask({
                    title: "Xóa mục này?",
                    description:
                      "Mục sẽ bị xóa khỏi danh sách. Chỉ có hiệu lực sau khi bạn bấm Lưu.",
                    onConfirm: () =>
                      setFeatures((f) => ({
                        ...f,
                        infoItems: f.infoItems.filter((_, i) => i !== index),
                      })),
                  })
                }
              />
                  <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="text-xs font-medium uppercase tracking-wide text-[#6b7a90]">
                      Mục {index + 1}
                    </span>
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-[#1a2332]">
                      <input
                        type="checkbox"
                        className="size-4 rounded border-[#cfd8e6]"
                        checked={item.isHighlighted}
                        disabled={
                          !item.isHighlighted &&
                          highlightCount >= PDP_FEATURES_MAX_HIGHLIGHTS
                        }
                        onChange={(e) =>
                          setFeatures((f) => ({
                            ...f,
                            infoItems: f.infoItems.map((row, i) =>
                              i === index
                                ? { ...row, isHighlighted: e.target.checked }
                                : row,
                            ),
                          }))
                        }
                      />
                      Nổi bật
                    </label>
                  </div>
                  <FieldGroup label="Icon">
                    <Select
                      value={item.iconKey}
                      onValueChange={(v) =>
                        setFeatures((f) => ({
                          ...f,
                          infoItems: f.infoItems.map((row, i) =>
                            i === index ? { ...row, iconKey: v } : row,
                          ),
                        }))
                      }
                    >
                      <SelectTrigger className={adminFieldInputClass}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ICON_KEYS.map((key) => (
                          <SelectItem key={key} value={key}>
                            {key}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FieldGroup>
                  <FieldGroup
                    label="Tiêu đề"
                    className="mt-3"
                    required
                    error={fieldErrors[`item-${index}-title`]}
                  >
                    <Input
                      value={item.title}
                      onChange={(e) => {
                        setFeatures((f) => ({
                          ...f,
                          infoItems: f.infoItems.map((row, i) =>
                            i === index ? { ...row, title: e.target.value } : row,
                          ),
                        }));
                        setFieldErrors((err) =>
                          clearAdminFieldError(err, `item-${index}-title`),
                        );
                      }}
                      className={adminInputClass(
                        Boolean(fieldErrors[`item-${index}-title`]),
                      )}
                    />
                  </FieldGroup>
                  <FieldGroup
                    label="Mô tả"
                    className="mt-3"
                    required
                    error={fieldErrors[`item-${index}-description`]}
                  >
                    <AutoResizeTextarea
                      value={item.description}
                      onChange={(value) => {
                        setFeatures((f) => ({
                          ...f,
                          infoItems: f.infoItems.map((row, i) =>
                            i === index ? { ...row, description: value } : row,
                          ),
                        }));
                        setFieldErrors((err) =>
                          clearAdminFieldError(
                            err,
                            `item-${index}-description`,
                          ),
                        );
                      }}
                    />
                  </FieldGroup>
                </div>
              </div>
            ))}
          </div>
        )}
      </FormSection>
    </VehicleEditTabShell>
    {confirmDialog}
    </>
  );
}