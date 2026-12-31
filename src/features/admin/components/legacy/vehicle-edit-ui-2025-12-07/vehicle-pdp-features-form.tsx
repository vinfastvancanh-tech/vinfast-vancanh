"use client";

import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { VehiclePdpAdminNav } from "@/features/admin/components/vehicle-pdp-admin-nav";
import { ScopeImageUpload } from "@/features/admin/components/scope-image-upload";
import {
  EntityContainer,
  EntityHeader,
} from "@/features/admin/components/entity-components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { adminApi } from "@/features/admin/lib/admin-api";
import type {
  PdpFeatureInfoItemMock,
  PdpFeaturesPreset,
} from "@/features/vehicles/lib/vehicle-pdp-features-presets";
import { resolvePdpFeaturesPreset } from "@/features/vehicles/lib/vehicle-pdp-features-presets";
import {
  PDP_FEATURES_MAX_HIGHLIGHTS,
  PDP_FEATURES_MAX_ITEMS,
} from "@/features/vehicles/lib/vehicle-pdp-admin-limits";
import { PDP_ICON_SRC_BY_KEY } from "@/features/vehicles/lib/vehicle-pdp-icons";

const adminSectionClass =
  "rounded-lg border border-[#e8edf3] bg-[#fcfcfd] p-4 md:p-5";

const ICON_KEYS = Object.keys(PDP_ICON_SRC_BY_KEY);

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

type VehiclePdpFeaturesFormProps = {
  vehicleId: string;
  vehicleName: string;
  vehicleSlug: string;
  initialFeatures: PdpFeaturesPreset;
  dbReady: boolean;
};

export function VehiclePdpFeaturesForm({
  vehicleId,
  vehicleName,
  vehicleSlug,
  initialFeatures,
  dbReady,
}: VehiclePdpFeaturesFormProps) {
  const [features, setFeatures] = useState<PdpFeaturesPreset>(initialFeatures);
  const [pending, setPending] = useState(false);
  const previewHref = `/xe/${vehicleSlug}#pdp-features`;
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

  const moveItem = useCallback((index: number, dir: -1 | 1) => {
    setFeatures((f) => {
      const next = [...f.infoItems];
      const target = index + dir;
      if (target < 0 || target >= next.length) return f;
      const tmp = next[index]!;
      next[index] = next[target]!;
      next[target] = tmp;
      return { ...f, infoItems: next };
    });
  }, []);

  async function save() {
    if (!dbReady) {
      toast.error("Chạy pnpm db:migrate trước khi lưu.");
      return;
    }
    const stageSrc =
      normalizedForSave.stageImageMobileSrc ||
      normalizedForSave.stageImageDesktopSrc;
    if (
      !normalizedForSave.sectionLabel ||
      !normalizedForSave.headline ||
      !stageSrc
    ) {
      toast.error("Nhập tiêu đề section, headline và ảnh xe stage.");
      return;
    }
    if (normalizedForSave.infoItems.length > PDP_FEATURES_MAX_ITEMS) {
      toast.error(`Tối đa ${PDP_FEATURES_MAX_ITEMS} mục.`);
      return;
    }
    const highlights = normalizedForSave.infoItems.filter((i) => i.isHighlighted);
    if (highlights.length > PDP_FEATURES_MAX_HIGHLIGHTS) {
      toast.error(`Tối đa ${PDP_FEATURES_MAX_HIGHLIGHTS} khối nổi bật.`);
      return;
    }
    const callouts = normalizedForSave.infoItems.filter((i) => !i.isHighlighted);
    if (callouts.length === 0) {
      toast.error("Cần ít nhất một mục callout (không đánh dấu nổi bật).");
      return;
    }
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
      setFeatures(normalizedForSave);
      toast.success("Đã lưu tính năng PDP.");
    } catch {
      toast.error("Không lưu được. Kiểm tra dữ liệu và thử lại.");
    } finally {
      setPending(false);
    }
  }

  return (
    <EntityContainer
      variant="plain"
      header={<EntityHeader title={`Tính năng PDP — ${vehicleName}`} />}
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
            const sample = resolvePdpFeaturesPreset(vehicleSlug);
            if (!sample) {
              toast.error(
                `Không có mẫu code cho slug «${vehicleSlug}». (Ví dụ: amio-s) — nhập tay hoặc đổi slug xe.`,
              );
              return;
            }
            setFeatures(sample);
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
        <strong>Một ảnh xe</strong> ở giữa (upload desktop + mobile bên dưới).{" "}
        <strong>Danh sách mục</strong> tối đa {PDP_FEATURES_MAX_ITEMS} (4 callout
        quanh xe + tối đa {PDP_FEATURES_MAX_HIGHLIGHTS} nổi bật). Carousel →
        tab «Carousel highlights».
      </p>

      <section className={`mb-4 space-y-3 ${adminSectionClass}`}>
        <h2 className="font-semibold">Tiêu đề section</h2>
        <div>
          <Label>Tiêu đề chính</Label>
          <Input
            className="mt-1"
            value={features.headline}
            onChange={(e) =>
              setFeatures((f) => ({ ...f, headline: e.target.value }))
            }
          />
        </div>
        <div>
          <Label>Nhãn phụ (dòng nhỏ phía trên)</Label>
          <Input
            className="mt-1"
            value={features.sectionLabel}
            onChange={(e) =>
              setFeatures((f) => ({ ...f, sectionLabel: e.target.value }))
            }
          />
        </div>
        <ScopeImageUpload
          scope="vehicles"
          entityId={vehicleId}
          label="Ảnh xe giữa stage"
          value={
            features.stageImageMobileSrc ||
            features.stageImageDesktopSrc ||
            null
          }
          onChange={(url) =>
            setFeatures((f) => ({
              ...f,
              stageImageDesktopSrc: url,
              stageImageMobileSrc: url,
            }))
          }
        />
        <p className="text-xs text-muted-foreground">
          Một ảnh dùng mọi kích thước màn hình (object-contain). Chỉ cần hai file
          khi VinFast crop khác hẳn mobile/desktop — có thể nhập URL thứ hai
          tay trong DB sau này.
        </p>
      </section>

      <section className={`space-y-4 ${adminSectionClass}`}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Danh sách mục</h2>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={!canAddItem}
            onClick={addItem}
          >
            <Plus className="mr-1 size-4" />
            Thêm mục
          </Button>
        </div>
        {features.infoItems.map((item, index) => (
          <div
            key={item.id}
            className="space-y-3 rounded-md border border-[#e8edf3] bg-white p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Mục {index + 1}
                {!item.isHighlighted && index < 4 ? " · callout" : ""}
              </span>
              <div className="flex gap-1">
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-8"
                  onClick={() => moveItem(index, -1)}
                  aria-label="Lên"
                >
                  <ChevronUp className="size-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-8"
                  onClick={() => moveItem(index, 1)}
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
                    setFeatures((f) => ({
                      ...f,
                      infoItems: f.infoItems.filter((_, i) => i !== index),
                    }))
                  }
                  aria-label="Xóa"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <Label>Icon</Label>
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
                  <SelectTrigger className="mt-1">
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
              </div>
              <div className="flex items-end gap-2 pb-1">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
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
                  Khối nổi bật (tối đa {PDP_FEATURES_MAX_HIGHLIGHTS})
                </label>
              </div>
            </div>
            <div>
              <Label>Tiêu đề</Label>
              <Input
                className="mt-1"
                value={item.title}
                onChange={(e) =>
                  setFeatures((f) => ({
                    ...f,
                    infoItems: f.infoItems.map((row, i) =>
                      i === index ? { ...row, title: e.target.value } : row,
                    ),
                  }))
                }
              />
            </div>
            <div>
              <Label>Mô tả</Label>
              <Textarea
                className="mt-1"
                rows={3}
                value={item.description}
                onChange={(e) =>
                  setFeatures((f) => ({
                    ...f,
                    infoItems: f.infoItems.map((row, i) =>
                      i === index
                        ? { ...row, description: e.target.value }
                        : row,
                    ),
                  }))
                }
              />
            </div>
          </div>
        ))}
        {features.infoItems.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Chưa có mục — bấm «Thêm mục» hoặc lưu từ preset mặc định.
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