"use client";

import { Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { VehiclePdpAdminNav } from "@/features/admin/components/vehicle-pdp-admin-nav";
import {
  EntityContainer,
  EntityHeader,
} from "@/features/admin/components/entity-components";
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
import { adminApi } from "@/features/admin/lib/admin-api";
import {
  PDP_SUMMARY_METRICS_MAX,
  PDP_SUMMARY_METRICS_MIN,
} from "@/features/vehicles/lib/vehicle-pdp-admin-limits";
import {
  PDP_BATTERY_BADGE_LABEL,
  type PdpBatteryBadgeKind,
  type PdpKeyFeatureMock,
} from "@/features/vehicles/lib/vehicle-pdp-product-summary-presets";
import type { VehiclePdpSummaryDbSlice } from "@/features/vehicles/lib/vehicle-pdp-product-summary-presets";

const adminSectionClass =
  "rounded-lg border border-[#e8edf3] bg-[#fcfcfd] p-4 md:p-5";

type VehiclePdpSummaryFormProps = {
  vehicleId: string;
  vehicleName: string;
  vehicleSlug: string;
  initialSummary: VehiclePdpSummaryDbSlice;
  dbReady: boolean;
};

function emptyMetric(): PdpKeyFeatureMock {
  return { title: "", value: "", unit: "" };
}

export function VehiclePdpSummaryForm({
  vehicleId,
  vehicleName,
  vehicleSlug,
  initialSummary,
  dbReady,
}: VehiclePdpSummaryFormProps) {
  const [sectionTitle, setSectionTitle] = useState(
    initialSummary.sectionTitle ?? "",
  );
  const [batteryBadge, setBatteryBadge] = useState<PdpBatteryBadgeKind>(
    initialSummary.batteryBadge,
  );
  const [keyFeatures, setKeyFeatures] = useState<PdpKeyFeatureMock[]>(
    initialSummary.keyFeatures.length > 0
      ? [...initialSummary.keyFeatures]
      : [emptyMetric()],
  );
  const [pending, setPending] = useState(false);

  const previewHref = `/xe/${vehicleSlug}#pdp-product-summary`;

  const normalized = useMemo((): VehiclePdpSummaryDbSlice | null => {
    const metrics = keyFeatures
      .map((f) => ({
        title: f.title.trim(),
        value: f.value.trim(),
        unit: f.unit.trim(),
      }))
      .filter((f) => f.title && f.value);
    if (metrics.length < PDP_SUMMARY_METRICS_MIN) return null;
    if (metrics.length > PDP_SUMMARY_METRICS_MAX) return null;
    return {
      sectionTitle: sectionTitle.trim(),
      batteryBadge,
      keyFeatures: metrics,
    };
  }, [batteryBadge, keyFeatures, sectionTitle]);

  function updateFeature(index: number, patch: Partial<PdpKeyFeatureMock>) {
    setKeyFeatures((rows) =>
      rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  }

  async function save() {
    if (!dbReady) {
      toast.error("Chạy pnpm db:migrate trước khi lưu.");
      return;
    }
    if (!normalized) {
      toast.error(
        `Cần ít nhất ${PDP_SUMMARY_METRICS_MIN} chỉ số (tiêu đề + giá trị).`,
      );
      return;
    }
    setPending(true);
    try {
      await adminApi.put(`vehicles/${vehicleId}/pdp-summary`, {
        json: normalized,
      });
      toast.success("Đã lưu chỉ số tóm tắt.");
    } catch {
      toast.error("Không lưu được. Kiểm tra dữ liệu và thử lại.");
    } finally {
      setPending(false);
    }
  }

  return (
    <EntityContainer
      variant="plain"
      header={<EntityHeader title={`Chỉ số tóm tắt — ${vehicleName}`} />}
    >
      <VehiclePdpAdminNav vehicleId={vehicleId} vehicleName={vehicleName} />
      <div className="mb-4 flex flex-wrap gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link href={previewHref} target="_blank" rel="noopener noreferrer">
            Xem trên web
          </Link>
        </Button>
      </div>
      {!dbReady ? (
        <p className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Chưa có bảng DB. Chạy <code className="font-mono">pnpm db:migrate</code>{" "}
          rồi tải lại trang.
        </p>
      ) : null}

      <section className={`mb-4 space-y-3 ${adminSectionClass}`}>
        <h2 className="font-semibold">Tiêu đề section</h2>
        <div>
          <Label>Tiêu đề chính</Label>
          <Input
            className="mt-1"
            value={sectionTitle}
            onChange={(e) => setSectionTitle(e.target.value)}
            placeholder="Để trống nếu không cần header trên section"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Tên xe trong khối giá («VinFast …») vẫn lấy từ Catalog.
        </p>
      </section>

      <section className={`mb-4 space-y-3 ${adminSectionClass}`}>
        <Label>Huy hiệu pin</Label>
        <Select
          value={batteryBadge}
          onValueChange={(v) => setBatteryBadge(v as PdpBatteryBadgeKind)}
        >
          <SelectTrigger className="max-w-md">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(PDP_BATTERY_BADGE_LABEL) as PdpBatteryBadgeKind[]).map(
              (key) => (
                <SelectItem key={key} value={key}>
                  {PDP_BATTERY_BADGE_LABEL[key]}
                </SelectItem>
              ),
            )}
          </SelectContent>
        </Select>
      </section>

      <section className={`space-y-4 ${adminSectionClass}`}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Chỉ số (cột dưới giá)</h2>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={keyFeatures.length >= PDP_SUMMARY_METRICS_MAX}
            onClick={() => setKeyFeatures((rows) => [...rows, emptyMetric()])}
          >
            <Plus className="mr-1 size-4" />
            Thêm chỉ số
          </Button>
        </div>
        {keyFeatures.map((metric, index) => (
          <div
            key={index}
            className="grid gap-3 rounded-md border border-[#e8edf3] bg-white p-3 md:grid-cols-3"
          >
            <div className="flex items-center justify-between md:col-span-3">
              <span className="text-xs font-medium text-muted-foreground">
                Chỉ số {index + 1}
              </span>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="size-8 text-destructive"
                disabled={keyFeatures.length <= 1}
                onClick={() =>
                  setKeyFeatures((rows) => rows.filter((_, i) => i !== index))
                }
                aria-label="Xóa chỉ số"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
            <div className="md:col-span-3">
              <Label>Tiêu đề</Label>
              <Input
                className="mt-1"
                value={metric.title}
                onChange={(e) =>
                  updateFeature(index, { title: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Giá trị</Label>
              <Input
                className="mt-1"
                value={metric.value}
                onChange={(e) =>
                  updateFeature(index, { value: e.target.value })
                }
              />
            </div>
            <div className="md:col-span-2">
              <Label>Đơn vị</Label>
              <Input
                className="mt-1"
                value={metric.unit}
                onChange={(e) =>
                  updateFeature(index, { unit: e.target.value })
                }
              />
            </div>
          </div>
        ))}
      </section>

      <div className="mt-6 flex flex-wrap gap-2 border-t border-[#e8edf3] pt-4">
        <Button type="button" onClick={save} disabled={pending}>
          {pending ? "Đang lưu…" : "Lưu"}
        </Button>
      </div>
    </EntityContainer>
  );
}