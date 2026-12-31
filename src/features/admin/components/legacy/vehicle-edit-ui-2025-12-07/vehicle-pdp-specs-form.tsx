"use client";

import { ChevronDown, ChevronUp, Info, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { VehiclePdpAdminNav } from "@/features/admin/components/vehicle-pdp-admin-nav";
import {
  EntityContainer,
  EntityHeader,
} from "@/features/admin/components/entity-components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { adminApi } from "@/features/admin/lib/admin-api";
import type { PdpSpecsPreset } from "@/features/vehicles/lib/vehicle-pdp-specs-presets";

const adminSectionClass =
  "rounded-lg border border-[#e8edf3] bg-[#fcfcfd] p-4 md:p-5";

function newId() {
  return crypto.randomUUID();
}

function emptySpecs(vehicleName: string): PdpSpecsPreset {
  return {
    sectionTitle: "Thông số sản phẩm",
    subtitle: `Thông số kỹ thuật chi tiết ${vehicleName}`,
    groups: [],
    notes: [],
  };
}

type VehiclePdpSpecsFormProps = {
  vehicleId: string;
  vehicleName: string;
  vehicleSlug: string;
  initialSpecs: PdpSpecsPreset | null;
  dbReady: boolean;
};

export function VehiclePdpSpecsForm({
  vehicleId,
  vehicleName,
  vehicleSlug,
  initialSpecs,
  dbReady,
}: VehiclePdpSpecsFormProps) {
  const [specs, setSpecs] = useState<PdpSpecsPreset>(
    initialSpecs ?? emptySpecs(vehicleName),
  );
  const [notesText, setNotesText] = useState(() =>
    (initialSpecs?.notes ?? []).join("\n"),
  );
  const [pending, setPending] = useState(false);

  const previewHref = `/xe/${vehicleSlug}#pdp-specs`;

  const normalizedForSave = useMemo(() => {
    const groups = specs.groups
      .map((g, gi) => ({
        ...g,
        sortOrder: gi + 1,
        rows: g.rows
          .filter((r) => r.label.trim() || r.value.trim())
          .map((r, ri) => ({
            ...r,
            label: r.label.trim(),
            value: r.value.trim(),
            sortOrder: ri + 1,
          })),
      }))
      .filter((g) => g.title.trim() && g.rows.length > 0);
    const notes = notesText
      .split("\n")
      .map((n) => n.trim())
      .filter(Boolean);
    return {
      sectionTitle: specs.sectionTitle.trim(),
      subtitle: specs.subtitle.trim(),
      groups,
      notes,
    };
  }, [notesText, specs]);

  const addGroup = useCallback(() => {
    setSpecs((s) => ({
      ...s,
      groups: [
        ...s.groups,
        {
          id: newId(),
          title: "Nhóm thông số mới",
          sortOrder: s.groups.length + 1,
          rows: [
            {
              id: newId(),
              label: "",
              value: "",
              sortOrder: 1,
            },
          ],
        },
      ],
    }));
  }, []);

  async function save() {
    if (!dbReady) {
      toast.error("Chạy pnpm db:migrate trước khi lưu thông số.");
      return;
    }
    if (!normalizedForSave.sectionTitle || !normalizedForSave.subtitle) {
      toast.error("Nhập tiêu đề và mô tả phụ section.");
      return;
    }
    setPending(true);
    try {
      await adminApi.put(`vehicles/${vehicleId}/pdp-specs`, {
        json: normalizedForSave,
      });
      setSpecs(normalizedForSave);
      setNotesText(normalizedForSave.notes.join("\n"));
      toast.success("Đã lưu thông số PDP.");
    } catch (err) {
      const msg =
        err &&
        typeof err === "object" &&
        "response" in err &&
        err.response instanceof Response
          ? await err.response.json().then((b) => b?.error).catch(() => null)
          : null;
      toast.error(
        typeof msg === "string" ? msg : "Không lưu được. Kiểm tra dữ liệu và thử lại.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <EntityContainer
      variant="plain"
      header={
        <EntityHeader title={`Thông số PDP — ${vehicleName}`} />
      }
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
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Chưa có bảng thông số trong DB. Chạy{" "}
          <code className="rounded bg-amber-100 px-1">pnpm db:migrate</code> rồi
          tải lại trang.
        </div>
      ) : null}

      <p className="mb-4 text-sm text-muted-foreground">
        Hiển thị trên web do <strong>Trạng thái công bố</strong> ở form Sửa xe —
        xe nháp không có trang /xe/[slug] cho khách.
      </p>

      <div className="w-full space-y-6">
        <section className={`space-y-4 ${adminSectionClass}`}>
          <h2 className="font-semibold">Tiêu đề section</h2>
          <div>
            <Label>Tiêu đề chính</Label>
            <Input
              className="mt-1"
              value={specs.sectionTitle}
              onChange={(e) =>
                setSpecs((s) => ({ ...s, sectionTitle: e.target.value }))
              }
            />
          </div>
          <div>
            <Label>Mô tả phụ (subtitle)</Label>
            <Textarea
              className="mt-1 min-h-[80px]"
              value={specs.subtitle}
              onChange={(e) =>
                setSpecs((s) => ({ ...s, subtitle: e.target.value }))
              }
            />
          </div>
        </section>

        <section className={adminSectionClass}>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-semibold">Nhóm thông số</h2>
            <Button type="button" size="sm" variant="outline" onClick={addGroup}>
              <Plus className="mr-1 size-4" />
              Thêm nhóm
            </Button>
          </div>
          <div className="mb-4 flex gap-2 rounded-md border border-[#d4e8fc] bg-[#eef5fd] px-3 py-2.5 text-sm text-[#0b3d6e]">
            <Info className="mt-0.5 size-4 shrink-0 text-[#075bc7]" aria-hidden />
            <p>
              <span className="font-medium">Hai kiểu dòng:</span>{" "}
              <strong>Kích thước / Pin</strong> — điền cả <em>Nhãn</em> và{" "}
              <em>Giá trị</em> (vd. Dung lượng pin → 1,024 kWh).{" "}
              <strong>Công nghệ trang bị</strong> — chỉ ghi{" "}
              <em>Giá trị</em>, <em>để trống Nhãn</em>; mỗi dòng = một tính năng
              (vd. Chìa khóa thông minh Smart Key).
            </p>
          </div>

          {specs.groups.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Chưa có nhóm. Bấm «Thêm nhóm» hoặc lưu mẫu Amio S bằng script seed
              (nếu slug khớp).
            </p>
          ) : null}

          <div className="space-y-6">
            {specs.groups.map((group, gi) => (
              <div
                key={group.id}
                className="rounded-md border border-[#e8edf3] bg-white p-4"
              >
                <div className="flex flex-wrap items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <Label>Tên nhóm</Label>
                    <Input
                      className="mt-1"
                      value={group.title}
                      onChange={(e) =>
                        setSpecs((s) => {
                          const groups = [...s.groups];
                          groups[gi] = { ...groups[gi], title: e.target.value };
                          return { ...s, groups };
                        })
                      }
                    />
                  </div>
                  <div className="flex gap-1 pt-6">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label="Lên"
                      disabled={gi === 0}
                      onClick={() =>
                        setSpecs((s) => {
                          const groups = [...s.groups];
                          [groups[gi - 1], groups[gi]] = [
                            groups[gi],
                            groups[gi - 1],
                          ];
                          return { ...s, groups };
                        })
                      }
                    >
                      <ChevronUp className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label="Xuống"
                      disabled={gi === specs.groups.length - 1}
                      onClick={() =>
                        setSpecs((s) => {
                          const groups = [...s.groups];
                          [groups[gi], groups[gi + 1]] = [
                            groups[gi + 1],
                            groups[gi],
                          ];
                          return { ...s, groups };
                        })
                      }
                    >
                      <ChevronDown className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="text-destructive"
                      aria-label="Xóa nhóm"
                      onClick={() =>
                        setSpecs((s) => ({
                          ...s,
                          groups: s.groups.filter((_, i) => i !== gi),
                        }))
                      }
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  {group.rows.map((row, ri) => (
                    <div
                      key={row.id}
                      className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]"
                    >
                      <div>
                        <Label className="text-xs">
                          Nhãn{" "}
                          <span className="font-normal text-muted-foreground">
                            (tuỳ chọn)
                          </span>
                        </Label>
                        <Input
                          value={row.label}
                          onChange={(e) =>
                            setSpecs((s) => {
                              const groups = [...s.groups];
                              const rows = [...groups[gi].rows];
                              rows[ri] = { ...rows[ri], label: e.target.value };
                              groups[gi] = { ...groups[gi], rows };
                              return { ...s, groups };
                            })
                          }
                        />
                      </div>
                      <div>
                        <Label className="text-xs">
                          Giá trị{" "}
                          <span className="font-normal text-muted-foreground">
                            (tuỳ chọn)
                          </span>
                        </Label>
                        <Textarea
                          className="min-h-[72px]"
                          rows={2}
                          placeholder="Kích thước/Pin: ghi số liệu. Công nghệ trang bị: ghi cả câu, để trống Nhãn."
                          value={row.value}
                          onChange={(e) =>
                            setSpecs((s) => {
                              const groups = [...s.groups];
                              const rows = [...groups[gi].rows];
                              rows[ri] = { ...rows[ri], value: e.target.value };
                              groups[gi] = { ...groups[gi], rows };
                              return { ...s, groups };
                            })
                          }
                        />
                      </div>
                      <div className="flex items-end">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="text-destructive"
                          aria-label="Xóa dòng"
                          onClick={() =>
                            setSpecs((s) => {
                              const groups = [...s.groups];
                              groups[gi] = {
                                ...groups[gi],
                                rows: groups[gi].rows.filter((_, i) => i !== ri),
                              };
                              return { ...s, groups };
                            })
                          }
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setSpecs((s) => {
                        const groups = [...s.groups];
                        groups[gi] = {
                          ...groups[gi],
                          rows: [
                            ...groups[gi].rows,
                            {
                              id: newId(),
                              label: "",
                              value: "",
                              sortOrder: groups[gi].rows.length + 1,
                            },
                          ],
                        };
                        return { ...s, groups };
                      })
                    }
                  >
                    <Plus className="mr-1 size-4" />
                    Thêm dòng
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={`space-y-3 ${adminSectionClass}`}>
          <h2 className="font-semibold">Lưu ý (bullet)</h2>
          <div
            className="flex gap-2 rounded-md border border-[#d4e8fc] bg-[#eef5fd] px-3 py-2.5 text-sm text-[#0b3d6e]"
            role="note"
          >
            <Info
              className="mt-0.5 size-4 shrink-0 text-[#075bc7]"
              aria-hidden
            />
            <p>
              <span className="font-medium">Cách viết:</span> mỗi bullet trên
              web = <strong>một dòng</strong> trong ô (Enter để xuống dòng).
              Không cần gạch đầu dòng hay nhiều ô — ví dụ dòng 1 là lưu ý đầu,
              dòng 2 là lưu ý tiếp theo.
            </p>
          </div>
          <Textarea
            className="min-h-[140px] font-mono text-sm"
            value={notesText}
            onChange={(e) => setNotesText(e.target.value)}
            placeholder={"Dòng 1: lưu ý đầu\nDòng 2: lưu ý tiếp theo"}
          />
        </section>

        <div className="flex flex-wrap gap-2 border-t border-[#e8edf3] pt-4">
          <Button type="button" onClick={save} disabled={pending || !dbReady}>
            {pending ? "Đang lưu…" : "Lưu thông số"}
          </Button>
        </div>
      </div>
    </EntityContainer>
  );
}