"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { ScopeImageUpload } from "@/features/admin/components/scope-image-upload";
import {
  AdminLabeledField,
  adminInputClass,
} from "@/features/admin/components/admin-labeled-field";
import {
  EntityContainer,
  EntityHeader,
} from "@/features/admin/components/entity-components";
import { HeroPreviewModal } from "@/features/admin/components/hero-preview-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";
import { adminApi } from "@/features/admin/lib/admin-api";
import {
  heroSlidesFormSchema,
  type HeroSlidesFormValues,
} from "@/features/shared/lib/form-schemas/hero-slides";
import { rhfAdminSubmitOptions } from "@/features/admin/lib/rhf-admin";
import { useAdminMutationSync } from "@/features/admin/hooks/use-admin-mutation-sync";
import type { HeroSlide, LandingSiteSettings } from "@/features/marketing/lib/landing-site-settings";
import {
  emptyHeroSlide,
  FULL_HERO_BANNER_SPEC,
  HERO_IMAGE_ALT_MAX_LENGTH,
  normalizeHeroSlide,
} from "@/features/marketing/lib/landing-site-settings";

function TextToggle({
  checked,
  onCheckedChange,
  label,
}: {
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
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
      <span className="text-sm font-medium text-[#1a2332]">{label}</span>
    </div>
  );
}

export function LandingBannerSettings({
  initial,
}: {
  initial: LandingSiteSettings;
}) {
  const form = useForm<HeroSlidesFormValues>({
    resolver: zodResolver(heroSlidesFormSchema),
    defaultValues: {
      slides:
        initial.heroSlides.length > 0
          ? initial.heroSlides.map((s) => normalizeHeroSlide(s))
          : [emptyHeroSlide()],
    },
  });
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "slides",
  });
  const slides = useWatch({ control: form.control, name: "slides" });
  const { errors, isSubmitting } = form.formState;
  const [previewOpen, setPreviewOpen] = useState(false);
  const syncAdmin = useAdminMutationSync();

  const slidesRootError =
    typeof errors.slides?.message === "string"
      ? errors.slides.message
      : undefined;

  async function onSubmit(data: HeroSlidesFormValues) {
    try {
      await adminApi.put("landing-settings", {
        json: { heroSlides: data.slides },
      });
      toast.success("Đã lưu banner.");
      form.reset(data);
      await syncAdmin();
    } catch {
      toast.error("Không lưu được banner.");
    }
  }

  const saveBanner = form.handleSubmit(
    onSubmit,
    rhfAdminSubmitOptions.onInvalid,
  );

  return (
    <EntityContainer
      variant="plain"
      header={
        <EntityHeader
          title="Banner trang chủ"
          trailing={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                className="border-[#e8edf3] bg-white shadow-none"
                onClick={() => setPreviewOpen(true)}
              >
                <Eye className="size-4" />
                Xem trước
              </Button>
              <Button type="button" onClick={saveBanner} disabled={isSubmitting}>
                {isSubmitting ? "Đang lưu…" : "Lưu banner"}
              </Button>
            </div>
          }
        />
      }
    >
      <div className="space-y-4">
        {fields.map((field, index) => {
          const slide = slides[index] ?? field;
          return (
          <div
            key={field.id}
            className="rounded-lg border border-[#e8edf3] bg-[#fcfcfd] p-4"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#1a2332]">
                Slide {index + 1}
              </span>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-destructive"
                disabled={fields.length <= 1}
                onClick={() => remove(index)}
              >
                <Trash2 className="mr-1 size-4" />
                Xóa
              </Button>
            </div>
            <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
              <div className="min-w-0 space-y-4">
                <AdminLabeledField label="Kiểu hiển thị">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant={slide.layout === "split" ? "default" : "outline"}
                      className={cn(
                        slide.layout !== "split" &&
                          "border-[#e8edf3] bg-white shadow-none",
                      )}
                      onClick={() =>
                        form.setValue(
                          `slides.${index}.layout`,
                          "split",
                          { shouldDirty: true },
                        )
                      }
                    >
                      Phông xanh + ảnh phải
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={slide.layout === "full" ? "default" : "outline"}
                      className={cn(
                        slide.layout !== "full" &&
                          "border-[#e8edf3] bg-white shadow-none",
                      )}
                      onClick={() => {
                        const current = form.getValues(`slides.${index}`);
                        form.setValue(
                          `slides.${index}`,
                          { ...current, layout: "full", showText: false },
                          { shouldDirty: true },
                        );
                      }}
                    >
                      Ảnh full màn
                    </Button>
                  </div>
                </AdminLabeledField>
                {slide.layout === "full" ? (
                  <p className="text-xs text-[#536278]">
                    Yêu cầu: {FULL_HERO_BANNER_SPEC.sizeLabel} (
                    {FULL_HERO_BANNER_SPEC.ratioLabel})
                  </p>
                ) : null}
                <ScopeImageUpload
                  mediaType="landing_hero"
                  label="Ảnh banner"
                  required
                  previewSize="banner"
                  error={errors.slides?.[index]?.imageSrc?.message}
                  value={slide.imageSrc.trim() || null}
                  onChange={(url) => {
                    const previous = form.getValues(`slides.${index}.imageSrc`);
                    if (url !== previous) {
                      form.setValue(`slides.${index}.imageAlt`, "", {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }
                    form.setValue(`slides.${index}.imageSrc`, url, {
                      shouldDirty: true,
                    });
                  }}
                />
                <AdminLabeledField
                  label="Mô tả ảnh (alt)"
                  controlId={`hero-alt-${field.id}`}
                  error={errors.slides?.[index]?.imageAlt?.message}
                  hint="Mô tả thông tin có ý nghĩa trong ảnh, không lặp lại chữ đã hiển thị. Để trống nếu chỉ là ảnh trang trí."
                >
                  <Input
                    id={`hero-alt-${field.id}`}
                    className={adminInputClass()}
                    maxLength={HERO_IMAGE_ALT_MAX_LENGTH}
                    aria-invalid={Boolean(errors.slides?.[index]?.imageAlt)}
                    placeholder="Nhập mô tả ngắn, đúng nội dung ảnh"
                    {...form.register(`slides.${index}.imageAlt`)}
                  />
                </AdminLabeledField>
              </div>

              <div className="rounded-lg border border-[#e8edf3] bg-white p-4">
                <p className="text-sm font-medium text-[#1a2332]">Nội dung chữ</p>
                <div className="mt-3">
                  <TextToggle
                    checked={slide.showText}
                    onCheckedChange={(showText) =>
                      form.setValue(`slides.${index}.showText`, showText, {
                        shouldDirty: true,
                      })
                    }
                    label="Điền thêm chữ"
                  />
                </div>
                {slide.showText ? (
                  <div className="mt-4 space-y-4">
                    <AdminLabeledField label="Dòng nhỏ">
                      <Input
                        className={adminInputClass()}
                        {...form.register(`slides.${index}.eyebrow`)}
                      />
                    </AdminLabeledField>
                    <AdminLabeledField label="Tiêu đề">
                      <Textarea
                        className="min-h-[4.5rem] resize-y bg-white"
                        placeholder="Xuống dòng để xuống hàng"
                        {...form.register(`slides.${index}.title`)}
                      />
                    </AdminLabeledField>
                    <AdminLabeledField label="Chữ nút">
                      <Input
                        className={adminInputClass()}
                        {...form.register(`slides.${index}.ctaLabel`)}
                      />
                    </AdminLabeledField>
                    <AdminLabeledField label="Link nút">
                      <Input
                        className={adminInputClass()}
                        {...form.register(`slides.${index}.ctaHref`)}
                      />
                    </AdminLabeledField>
                  </div>
                ) : (
                  <p className="mt-3 text-xs leading-relaxed text-[#536278]">
                    Đang tắt — banner chỉ hiển thị ảnh. Bật công tắc để thêm dòng
                    nhỏ, tiêu đề và nút CTA.
                  </p>
                )}
              </div>
            </div>
          </div>
        );
        })}
      </div>
      {slidesRootError ? (
        <p className="mt-2 text-sm text-destructive">{slidesRootError}</p>
      ) : null}
      <div className="mt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => append(emptyHeroSlide())}
        >
          <Plus className="mr-1 size-4" />
          Thêm ảnh
        </Button>
      </div>
      <HeroPreviewModal
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        slides={slides}
      />
    </EntityContainer>
  );
}