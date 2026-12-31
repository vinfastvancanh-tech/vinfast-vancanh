"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { cn } from "cn";
import {
  EntityContainer,
  EntityHeader,
} from "@/features/admin/components/entity-components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AdminLabeledField,
  adminInputClass,
} from "@/features/admin/components/admin-labeled-field";
import { adminApi } from "@/features/admin/lib/admin-api";
import {
  clearAdminFieldError,
  scrollToFirstAdminFieldError,
  type AdminFieldErrors,
} from "@/features/admin/lib/admin-form-field-errors";
import {
  colorPaletteDraftSchema,
  type ColorPaletteDraftValues,
} from "@/features/shared/lib/form-schemas/color-palette-draft";
import { rhfAdminSubmitOptions } from "@/features/admin/lib/rhf-admin";
import { useAdminMutationSync } from "@/features/admin/hooks/use-admin-mutation-sync";
import type { VehicleColorPaletteEntry } from "@/features/vehicles/lib/vehicle-color-palette";

const adminSectionClass =
  "rounded-lg border border-[#e8edf3] bg-[#fcfcfd] p-4 md:p-5";

export function VehicleColorPaletteSettings({
  initialItems,
}: {
  initialItems: VehicleColorPaletteEntry[];
}) {
  const [items, setItems] = useState(initialItems);
  const [pending, setPending] = useState(false);
  const draftForm = useForm<ColorPaletteDraftValues>({
    resolver: zodResolver(colorPaletteDraftSchema),
    defaultValues: {
      colorKey: "",
      name: "",
      colorCode: "#E4002B",
      sortOrder: items.length + 1,
    },
  });
  const draftErrors = draftForm.formState.errors;
  const [loadError, setLoadError] = useState<string | null>(null);
  const [rowErrors, setRowErrors] = useState<Record<number, AdminFieldErrors>>(
    {},
  );
  const [addError, setAddError] = useState<string | null>(null);
  const syncAdmin = useAdminMutationSync();

  const reloadPalette = useCallback(async () => {
    const res = await adminApi
      .get("vehicle-color-palette")
      .json<{ items: VehicleColorPaletteEntry[] }>();
    setItems(res.items);
    setLoadError(null);
  }, []);

  function isHexColor(value: string) {
    return /^#?[0-9A-Fa-f]{6}$/.test(value.trim());
  }

  useEffect(() => {
    let cancelled = false;
    void adminApi
      .get("vehicle-color-palette")
      .json<{ items: VehicleColorPaletteEntry[] }>()
      .then((res) => {
        if (!cancelled) {
          setItems(res.items);
          setLoadError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError(
            "Không tải được danh sách. Kiểm tra đăng nhập admin và pnpm db:migrate.",
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const saveRow = useCallback(async (item: VehicleColorPaletteEntry, index: number) => {
    if (!item.id) return;
    const next: AdminFieldErrors = {};
    if (!item.name.trim()) {
      next.name = "Nhập tên hiển thị.";
    }
    if (!isHexColor(item.colorCode)) {
      next.colorCode = "Mã hex hợp lệ (6 ký tự, vd. #E4002B).";
    }
    if (Object.keys(next).length > 0) {
      setRowErrors((rows) => ({ ...rows, [index]: next }));
      return;
    }
    setRowErrors((rows) => {
      const copy = { ...rows };
      delete copy[index];
      return copy;
    });
    setPending(true);
    try {
      await adminApi.patch(`vehicle-color-palette/${item.id}`, {
        json: {
          name: item.name,
          colorCode: item.colorCode,
          sortOrder: item.sortOrder ?? 0,
          isActive: item.isActive !== false,
        },
      });
      toast.success("Đã lưu màu.");
      await reloadPalette();
      await syncAdmin();
    } catch {
      toast.error("Không lưu được.");
    } finally {
      setPending(false);
    }
  }, [reloadPalette, syncAdmin]);

  async function addColor(values: ColorPaletteDraftValues) {
    setAddError(null);
    setPending(true);
    try {
      const created = await adminApi
        .post("vehicle-color-palette", {
          json: {
            colorKey: values.colorKey.trim(),
            name: values.name.trim(),
            colorCode: values.colorCode,
            sortOrder: values.sortOrder,
            isActive: true,
          },
        })
        .json<VehicleColorPaletteEntry>();
      setItems((rows) => {
        const next = [...rows, created];
        draftForm.reset({
          colorKey: "",
          name: "",
          colorCode: "#E4002B",
          sortOrder: next.length + 1,
        });
        return next;
      });
      toast.success("Đã thêm màu.");
      await reloadPalette();
      await syncAdmin();
    } catch {
      setAddError("Không thêm được (key trùng hoặc mã màu không hợp lệ).");
    } finally {
      setPending(false);
    }
  }

  return (
    <EntityContainer
      variant="plain"
      header={<EntityHeader title="Bảng màu xe (catalog & PDP)" />}
    >
      <p className="mb-4 text-sm text-muted-foreground">
        Danh sách này dùng cho select màu khi sửa xe. Catalog và chấm màu PDP
        lấy hex từ đây — không còn hardcode trong code.
      </p>
      {loadError ? (
        <p className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {loadError}
        </p>
      ) : null}
      {items.length === 0 && !loadError ? (
        <p className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Chưa có màu — chạy{" "}
          <code className="font-mono">pnpm db:migrate</code> hoặc{" "}
          <code className="font-mono">pnpm db:seed-palette</code>, rồi tải lại
          trang.
        </p>
      ) : null}

      <section className={`mb-6 space-y-3 ${adminSectionClass}`}>
        <h2 className="font-semibold">Thêm màu</h2>
        {addError ? (
          <p className="text-sm text-destructive" data-field-error="true">
            {addError}
          </p>
        ) : null}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
          <AdminLabeledField
            label="Mã key (slug)"
            required
            error={draftErrors.colorKey?.message}
            controlId="palette-color-key"
          >
            <Input
              id="palette-color-key"
              className={cn(
                adminInputClass(Boolean(draftErrors.colorKey)),
                "font-mono text-xs",
              )}
              placeholder="vd: do-tuoi"
              {...draftForm.register("colorKey", {
                onChange: () => setAddError(null),
              })}
            />
          </AdminLabeledField>
          <AdminLabeledField
            label="Tên hiển thị"
            required
            error={draftErrors.name?.message}
            controlId="palette-color-name"
          >
            <Input
              id="palette-color-name"
              className={adminInputClass(Boolean(draftErrors.name))}
              {...draftForm.register("name", {
                onChange: () => setAddError(null),
              })}
            />
          </AdminLabeledField>
          <AdminLabeledField
            label="Hex"
            required
            error={draftErrors.colorCode?.message}
          >
            <Input
              className={cn(
                adminInputClass(Boolean(draftErrors.colorCode)),
                "font-mono",
              )}
              {...draftForm.register("colorCode", {
                onChange: () => setAddError(null),
              })}
            />
          </AdminLabeledField>
          <div className="flex items-end">
            <Button
              type="button"
              onClick={draftForm.handleSubmit(
                addColor,
                rhfAdminSubmitOptions.onInvalid,
              )}
              disabled={pending}
            >
              <Plus className="mr-1 size-4" />
              Thêm
            </Button>
          </div>
        </div>
      </section>

      <section className={`space-y-4 ${adminSectionClass}`}>
        <h2 className="font-semibold">Danh sách</h2>
        {items.map((item, index) => (
          <div
            key={item.id ?? item.key}
            className="grid gap-3 rounded-md border border-[#e8edf3] bg-white p-3 md:grid-cols-[1fr_1fr_auto_auto]"
          >
            <span className="text-xs text-muted-foreground md:col-span-4">
              key: <code>{item.key}</code>
            </span>
            <div data-field-error={rowErrors[index]?.name ? "true" : undefined}>
              <Input
                className={adminInputClass(Boolean(rowErrors[index]?.name))}
                value={item.name}
                aria-invalid={Boolean(rowErrors[index]?.name)}
                onChange={(e) => {
                  setItems((rows) =>
                    rows.map((r, i) =>
                      i === index ? { ...r, name: e.target.value } : r,
                    ),
                  );
                  setRowErrors((rows) => {
                    const copy = { ...rows };
                    const row = copy[index];
                    if (row?.name) {
                      const next = clearAdminFieldError(row, "name");
                      if (Object.keys(next).length === 0) delete copy[index];
                      else copy[index] = next;
                    }
                    return copy;
                  });
                }}
              />
              {rowErrors[index]?.name ? (
                <p className="mt-1 text-sm text-destructive">
                  {rowErrors[index]?.name}
                </p>
              ) : null}
            </div>
            <div
              data-field-error={rowErrors[index]?.colorCode ? "true" : undefined}
            >
              <Input
                className={cn(
                  adminInputClass(Boolean(rowErrors[index]?.colorCode)),
                  "font-mono",
                )}
                value={item.colorCode}
                aria-invalid={Boolean(rowErrors[index]?.colorCode)}
                onChange={(e) => {
                  setItems((rows) =>
                    rows.map((r, i) =>
                      i === index ? { ...r, colorCode: e.target.value } : r,
                    ),
                  );
                  setRowErrors((rows) => {
                    const copy = { ...rows };
                    const row = copy[index];
                    if (row?.colorCode) {
                      const next = clearAdminFieldError(row, "colorCode");
                      if (Object.keys(next).length === 0) delete copy[index];
                      else copy[index] = next;
                    }
                    return copy;
                  });
                }}
              />
              {rowErrors[index]?.colorCode ? (
                <p className="mt-1 text-sm text-destructive">
                  {rowErrors[index]?.colorCode}
                </p>
              ) : null}
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={item.isActive !== false}
                onChange={(e) =>
                  setItems((rows) =>
                    rows.map((r, i) =>
                      i === index ? { ...r, isActive: e.target.checked } : r,
                    ),
                  )
                }
              />
              Bật
            </label>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={pending || !item.id}
              onClick={() => saveRow(items[index]!, index)}
            >
              Lưu dòng
            </Button>
          </div>
        ))}
      </section>
    </EntityContainer>
  );
}