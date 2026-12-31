"use client";

import { GripVertical, Plus } from "lucide-react";
import {
  useCallback,
  useMemo,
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
import { useAdminConfirm } from "@/features/admin/hooks/use-admin-confirm";
import { useAdminMutationSync } from "@/features/admin/hooks/use-admin-mutation-sync";
import { adminApi } from "@/features/admin/lib/admin-api";
import type {
  PdpHighlightSlideMock,
  PdpHighlightsPreset,
} from "@/features/vehicles/lib/vehicle-pdp-highlights-presets";

const DND_SLIDE = "application/x-vf-highlight-slide";

function reorderSlides(
  list: PdpHighlightSlideMock[],
  from: number,
  to: number,
): PdpHighlightSlideMock[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved!);
  return next;
}

function newSlide(): PdpHighlightSlideMock {
  return {
    id: crypto.randomUUID(),
    description: "",
    imageDesktopSrc: "",
    imageMobileSrc: "",
    sortOrder: 0,
  };
}

function SlideDragRail({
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

type VehiclePdpHighlightsFormProps = {
  vehicleId: string;
  vehicleName: string;
  vehicleSlug: string;
  isPublished: boolean;
  initialHighlights: PdpHighlightsPreset;
  dbReady: boolean;
};

export function VehiclePdpHighlightsForm({
  vehicleId,
  vehicleName,
  vehicleSlug,
  isPublished,
  initialHighlights,
  dbReady,
}: VehiclePdpHighlightsFormProps) {
  const [draft, setDraft] = useHydratedTabDraft("pdp-highlights", () => ({
    highlights: initialHighlights,
    savedFingerprint: JSON.stringify(initialHighlights),
  }));
  const { highlights, savedFingerprint } = draft;
  const setHighlights = useCallback(
    (action: SetStateAction<PdpHighlightsPreset>) => {
      setDraft((current) => ({
        ...current,
        highlights:
          typeof action === "function" ? action(current.highlights) : action,
      }));
    },
    [setDraft],
  );
  const [pending, setPending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<AdminFieldErrors>({});
  const [dragSlideIndex, setDragSlideIndex] = useState<number | null>(null);
  const [dropSlideIndex, setDropSlideIndex] = useState<number | null>(null);
  const { ask, confirmDialog } = useAdminConfirm();
  const syncAdmin = useAdminMutationSync();
  const previewHref = `/xe/${vehicleSlug}#pdp-highlights`;
  const isDirty = JSON.stringify(highlights) !== savedFingerprint;

  const normalizedForSave = useMemo(() => {
    const slides = highlights.slides
      .filter((s) => {
        const img =
          s.imageMobileSrc.trim() || s.imageDesktopSrc.trim();
        return s.description.trim() && img;
      })
      .map((slide, index) => {
        const img =
          slide.imageMobileSrc.trim() || slide.imageDesktopSrc.trim();
        return {
          ...slide,
          sortOrder: index + 1,
          description: slide.description.trim(),
          imageDesktopSrc: img,
          imageMobileSrc: img,
        };
      });
    return {
      sectionTitle: highlights.sectionTitle.trim(),
      slides,
    };
  }, [highlights]);

  const addSlide = useCallback(() => {
    setHighlights((h) => ({
      ...h,
      slides: [...h.slides, newSlide()],
    }));
  }, []);

  function moveSlide(from: number, to: number) {
    setHighlights((h) => ({ ...h, slides: reorderSlides(h.slides, from, to) }));
  }

  function validateForm(): boolean {
    const next: AdminFieldErrors = {};
    if (!highlights.sectionTitle.trim()) {
      next.sectionTitle = "Nhập tiêu đề chính.";
    }
    highlights.slides.forEach((slide, index) => {
      const img =
        slide.imageMobileSrc.trim() || slide.imageDesktopSrc.trim();
      const desc = slide.description.trim();
      if (!img && !desc) return;
      if (!img) {
        next[`slide-${index}-image`] = "Tải ảnh.";
      }
      if (!desc) {
        next[`slide-${index}-description`] = "Nhập mô tả.";
      }
    });
    if (normalizedForSave.slides.length === 0) {
      next._slides =
        highlights.slides.length === 0
          ? "Thêm ít nhất một slide (ảnh + mô tả)."
          : "Cần ít nhất một slide đủ ảnh và mô tả.";
    }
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
    setPending(true);
    try {
      await adminApi.put(`vehicles/${vehicleId}/pdp-highlights`, {
        json: normalizedForSave,
      });
      setDraft({
        highlights: normalizedForSave,
        savedFingerprint: JSON.stringify(normalizedForSave),
      });
      setFieldErrors({});
      await syncAdmin();
      toast.success("Đã lưu carousel highlights.");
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
        <FieldGroup
          label="Tiêu đề chính"
          required
          error={fieldErrors.sectionTitle}
        >
          <Input
            value={highlights.sectionTitle}
            onChange={(e) => {
              setHighlights((h) => ({ ...h, sectionTitle: e.target.value }));
              setFieldErrors((err) =>
                clearAdminFieldError(err, "sectionTitle"),
              );
            }}
            className={adminInputClass(Boolean(fieldErrors.sectionTitle))}
          />
        </FieldGroup>
      </FormSection>

      <FormSection
        title="Các slide"
        error={fieldErrors._slides}
        action={
          <Button type="button" size="sm" variant="outline" onClick={addSlide}>
            <Plus className="mr-1 size-4" />
            Thêm slide
          </Button>
        }
      >
        {highlights.slides.length === 0 ? (
          <AdminFormEmptyState>Chưa có slides.</AdminFormEmptyState>
        ) : (
          <div className="space-y-3">
            {highlights.slides.map((slide, index) => (
              <div
                key={slide.id}
                className={cn(
                  "flex overflow-hidden rounded-lg border border-[#e8edf3] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]",
                  dropSlideIndex === index && dragSlideIndex !== null
                    ? "ring-2 ring-[#075bc7]/30"
                    : null,
                )}
                onDragOver={(e) => {
                  if (e.dataTransfer.types.includes(DND_SLIDE)) {
                    e.preventDefault();
                    setDropSlideIndex(index);
                  }
                }}
                onDragLeave={() => {
                  if (dropSlideIndex === index) setDropSlideIndex(null);
                }}
                onDrop={(e) => {
                  const raw = e.dataTransfer.getData(DND_SLIDE);
                  if (raw === "") return;
                  e.preventDefault();
                  const from = Number(raw);
                  if (!Number.isNaN(from)) moveSlide(from, index);
                  setDragSlideIndex(null);
                  setDropSlideIndex(null);
                }}
              >
                <aside className="flex w-12 shrink-0 items-center justify-center self-stretch border-r border-[#e8edf3] bg-[#f8fafc] px-1">
                  <SlideDragRail
                    label={`Kéo để đổi thứ tự slide ${index + 1}`}
                    onDragStart={(e) => {
                      e.dataTransfer.setData(DND_SLIDE, String(index));
                      e.dataTransfer.effectAllowed = "move";
                      setDragSlideIndex(index);
                    }}
                    onDragEnd={() => {
                      setDragSlideIndex(null);
                      setDropSlideIndex(null);
                    }}
                  />
                </aside>
                <div className="relative flex min-w-0 flex-1 flex-col gap-3 p-3 pr-10 sm:flex-row sm:items-start">
                  <AdminItemDeleteButton
                    label="Xóa slide"
                    onClick={() =>
                      ask({
                        title: "Xóa slide này?",
                        description:
                          "Slide sẽ bị xóa khỏi carousel. Chỉ có hiệu lực sau khi bạn bấm Lưu.",
                        onConfirm: () =>
                          setHighlights((h) => ({
                            ...h,
                            slides: h.slides.filter((_, i) => i !== index),
                          })),
                      })
                    }
                  />
                  <div className="shrink-0 sm:w-[7.5rem]">
                    <ScopeImageUpload
                      mediaType="vehicle_pdp_highlights"
                      label="Ảnh"
                      required
                      error={fieldErrors[`slide-${index}-image`]}
                      value={slide.imageMobileSrc || slide.imageDesktopSrc || null}
                      onChange={(url) => {
                        setHighlights((h) => ({
                          ...h,
                          slides: h.slides.map((row, i) =>
                            i === index
                              ? {
                                  ...row,
                                  imageDesktopSrc: url,
                                  imageMobileSrc: url,
                                }
                              : row,
                          ),
                        }));
                        setFieldErrors((err) =>
                          clearAdminFieldError(err, `slide-${index}-image`),
                        );
                      }}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <FieldGroup
                      label="Mô tả"
                      required
                      error={fieldErrors[`slide-${index}-description`]}
                    >
                      <Textarea
                        rows={3}
                        value={slide.description}
                        onChange={(e) => {
                          setHighlights((h) => ({
                            ...h,
                            slides: h.slides.map((row, i) =>
                              i === index
                                ? { ...row, description: e.target.value }
                                : row,
                            ),
                          }));
                          setFieldErrors((err) =>
                            clearAdminFieldError(
                              err,
                              `slide-${index}-description`,
                            ),
                          );
                        }}
                        className={cn(
                          "min-h-[4.5rem] resize-y bg-white",
                          fieldErrors[`slide-${index}-description`] &&
                            "border-destructive focus-visible:ring-destructive/25",
                        )}
                      />
                    </FieldGroup>
                  </div>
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