"use client";

import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { VehiclePdpAdminNav } from "@/features/admin/components/vehicle-pdp-admin-nav";
import {
  EntityContainer,
  EntityHeader,
} from "@/features/admin/components/entity-components";
import { ScopeImageUpload } from "@/features/admin/components/scope-image-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { adminApi } from "@/features/admin/lib/admin-api";
import type {
  PdpHighlightSlideMock,
  PdpHighlightsPreset,
} from "@/features/vehicles/lib/vehicle-pdp-highlights-presets";
import { resolvePdpHighlightsPreset } from "@/features/vehicles/lib/vehicle-pdp-highlights-presets";

const adminSectionClass =
  "rounded-lg border border-[#e8edf3] bg-[#fcfcfd] p-4 md:p-5";

function newSlide(): PdpHighlightSlideMock {
  return {
    id: crypto.randomUUID(),
    description: "",
    imageDesktopSrc: "",
    imageMobileSrc: "",
    sortOrder: 0,
  };
}

type VehiclePdpHighlightsFormProps = {
  vehicleId: string;
  vehicleName: string;
  vehicleSlug: string;
  initialHighlights: PdpHighlightsPreset;
  dbReady: boolean;
};

export function VehiclePdpHighlightsForm({
  vehicleId,
  vehicleName,
  vehicleSlug,
  initialHighlights,
  dbReady,
}: VehiclePdpHighlightsFormProps) {
  const [highlights, setHighlights] =
    useState<PdpHighlightsPreset>(initialHighlights);
  const [pending, setPending] = useState(false);
  const previewHref = `/xe/${vehicleSlug}#pdp-highlights`;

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

  const moveSlide = useCallback((index: number, dir: -1 | 1) => {
    setHighlights((h) => {
      const next = [...h.slides];
      const target = index + dir;
      if (target < 0 || target >= next.length) return h;
      const tmp = next[index]!;
      next[index] = next[target]!;
      next[target] = tmp;
      return { ...h, slides: next };
    });
  }, []);

  async function save() {
    if (!dbReady) {
      toast.error("Chạy pnpm db:migrate trước khi lưu.");
      return;
    }
    if (!normalizedForSave.sectionTitle) {
      toast.error("Nhập tiêu đề section carousel.");
      return;
    }
    if (normalizedForSave.slides.length === 0) {
      toast.error("Thêm ít nhất một slide (ảnh + mô tả).");
      return;
    }
    setPending(true);
    try {
      await adminApi.put(`vehicles/${vehicleId}/pdp-highlights`, {
        json: normalizedForSave,
      });
      setHighlights(normalizedForSave);
      toast.success("Đã lưu carousel highlights.");
    } catch {
      toast.error("Không lưu được. Kiểm tra dữ liệu và thử lại.");
    } finally {
      setPending(false);
    }
  }

  return (
    <EntityContainer
      variant="plain"
      header={<EntityHeader title={`Carousel highlights — ${vehicleName}`} />}
    >
      <VehiclePdpAdminNav vehicleId={vehicleId} vehicleName={vehicleName} />
      <div className="mb-4 flex flex-wrap gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link href={previewHref} target="_blank" rel="noopener noreferrer">
            Xem trên web
          </Link>
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            const sample = resolvePdpHighlightsPreset(vehicleSlug);
            if (!sample) {
              toast.error(
                `Không có mẫu code cho slug «${vehicleSlug}». (Ví dụ: amio-s)`,
              );
              return;
            }
            setHighlights(sample);
            toast.message("Đã điền form từ mẫu — bấm Lưu để ghi DB.");
          }}
        >
          Điền từ mẫu (preset)
        </Button>
      </div>
      {!dbReady ? (
        <p className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Chưa có bảng DB. Chạy <code className="font-mono">pnpm db:migrate</code>{" "}
          rồi tải lại trang.
        </p>
      ) : null}
      <p className="mb-4 text-sm text-muted-foreground">
        Section carousel riêng, dưới «Tính năng». Mỗi slide: một ảnh + mô tả
        (responsive). Desktop hiển thị tối đa 4 slide cùng lúc.
      </p>

      <section className={`mb-4 space-y-3 ${adminSectionClass}`}>
        <h2 className="font-semibold">Tiêu đề section</h2>
        <div>
          <Label>Tiêu đề chính</Label>
          <Input
            className="mt-1"
            value={highlights.sectionTitle}
            onChange={(e) =>
              setHighlights((h) => ({ ...h, sectionTitle: e.target.value }))
            }
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Carousel không dùng subtitle riêng trên web — chỉ tiêu đề chính.
        </p>
      </section>

      <section className={`space-y-4 ${adminSectionClass}`}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Slides</h2>
          <Button type="button" size="sm" variant="secondary" onClick={addSlide}>
            <Plus className="mr-1 size-4" />
            Thêm slide
          </Button>
        </div>
        {highlights.slides.map((slide, index) => (
          <div
            key={slide.id}
            className="space-y-3 rounded-md border border-[#e8edf3] bg-white p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Slide {index + 1}
              </span>
              <div className="flex gap-1">
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-8"
                  onClick={() => moveSlide(index, -1)}
                  aria-label="Lên"
                >
                  <ChevronUp className="size-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-8"
                  onClick={() => moveSlide(index, 1)}
                  aria-label="Xuống"
                >
                  <ChevronDown className="size-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-8 text-destructive"
                  onClick={() =>
                    setHighlights((h) => ({
                      ...h,
                      slides: h.slides.filter((_, i) => i !== index),
                    }))
                  }
                  aria-label="Xóa"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">Mô tả</p>
            <Textarea
              rows={3}
              value={slide.description}
              onChange={(e) =>
                setHighlights((h) => ({
                  ...h,
                  slides: h.slides.map((row, i) =>
                    i === index
                      ? { ...row, description: e.target.value }
                      : row,
                  ),
                }))
              }
            />
            <ScopeImageUpload
              scope="vehicles"
              entityId={vehicleId}
              label="Ảnh slide"
              value={
                slide.imageMobileSrc || slide.imageDesktopSrc || null
              }
              onChange={(url) =>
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
                }))
              }
            />
          </div>
        ))}
        {highlights.slides.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Chưa có slide — bấm «Thêm slide» hoặc «Điền từ mẫu» (nếu slug khớp
            preset).
          </p>
        ) : null}
      </section>

      <div className="mt-6 flex flex-wrap gap-2 border-t border-[#e8edf3] pt-4">
        <Button type="button" onClick={save} disabled={pending}>
          {pending ? "Đang lưu…" : "Lưu"}
        </Button>
      </div>
    </EntityContainer>
  );
}