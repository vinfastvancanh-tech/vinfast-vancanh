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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAdminConfirm } from "@/features/admin/hooks/use-admin-confirm";
import { useAdminMutationSync } from "@/features/admin/hooks/use-admin-mutation-sync";
import { adminApi } from "@/features/admin/lib/admin-api";
import type { PdpSpecsPreset } from "@/features/vehicles/lib/vehicle-pdp-specs-presets";

const DND_GROUP = "application/x-vf-spec-group";
const DND_ROW = "application/x-vf-spec-row";

function newId() {
  return crypto.randomUUID();
}

function reorder<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved!);
  return next;
}

function specsDirtyFingerprint(specs: PdpSpecsPreset, notesText: string) {
  return JSON.stringify({ specs, notesText });
}

function emptySpecs(): PdpSpecsPreset {
  return {
    sectionTitle: "",
    subtitle: "",
    groups: [],
    notes: [],
  };
}

function AutoResizeTextarea({
  value,
  onChange,
  className,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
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
      placeholder={placeholder}
      className={cn(
        "min-h-10 resize-none overflow-hidden bg-white py-2 leading-normal",
        className,
      )}
    />
  );
}

function RowDragHandle({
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
      className="inline-flex size-8 shrink-0 cursor-grab items-center justify-center self-center rounded-md text-[#6b7a90] hover:bg-[#f2f5fa] active:cursor-grabbing"
      aria-label={label}
    >
      <GripVertical className="size-4" aria-hidden />
    </button>
  );
}

function GroupDragRail({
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

type VehiclePdpSpecsFormProps = {
  vehicleId: string;
  vehicleName: string;
  vehicleSlug: string;
  isPublished: boolean;
  initialSpecs: PdpSpecsPreset | null;
  dbReady: boolean;
};

export function VehiclePdpSpecsForm({
  vehicleId,
  vehicleName,
  vehicleSlug,
  isPublished,
  initialSpecs,
  dbReady,
}: VehiclePdpSpecsFormProps) {
  const [draft, setDraft] = useHydratedTabDraft("pdp-specs", () => {
    const specs = initialSpecs ?? emptySpecs();
    const notesText = (initialSpecs?.notes ?? []).join("\n");
    return {
      specs,
      notesText,
      savedFingerprint: specsDirtyFingerprint(specs, notesText),
    };
  });
  const { specs, notesText, savedFingerprint } = draft;
  const setSpecs = useCallback((action: SetStateAction<PdpSpecsPreset>) => {
    setDraft((current) => ({
      ...current,
      specs: typeof action === "function" ? action(current.specs) : action,
    }));
  }, [setDraft]);
  const setNotesText = useCallback((action: SetStateAction<string>) => {
    setDraft((current) => ({
      ...current,
      notesText:
        typeof action === "function" ? action(current.notesText) : action,
    }));
  }, [setDraft]);
  const [pending, setPending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<AdminFieldErrors>({});
  const [dragGroupIndex, setDragGroupIndex] = useState<number | null>(null);
  const [dragRow, setDragRow] = useState<{ gi: number; ri: number } | null>(
    null,
  );
  const [dropGroupIndex, setDropGroupIndex] = useState<number | null>(null);
  const [dropRowIndex, setDropRowIndex] = useState<number | null>(null);
  const { ask, confirmDialog } = useAdminConfirm();
  const syncAdmin = useAdminMutationSync();

  const previewHref = `/xe/${vehicleSlug}#pdp-specs`;
  const isDirty =
    specsDirtyFingerprint(specs, notesText) !== savedFingerprint;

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

  function moveGroup(from: number, to: number) {
    setSpecs((s) => ({ ...s, groups: reorder(s.groups, from, to) }));
  }

  function moveRow(groupIndex: number, from: number, to: number) {
    setSpecs((s) => {
      const groups = [...s.groups];
      const group = groups[groupIndex];
      if (!group) return s;
      groups[groupIndex] = {
        ...group,
        rows: reorder(group.rows, from, to),
      };
      return { ...s, groups };
    });
  }

  function validateForm(): boolean {
    const next: AdminFieldErrors = {};
    if (!specs.sectionTitle.trim()) {
      next.sectionTitle = "Nhập tiêu đề chính.";
    }
    if (!specs.subtitle.trim()) {
      next.subtitle = "Nhập tiêu đề phụ.";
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
      toast.error("Chạy pnpm db:migrate trước khi lưu thông số.");
      return;
    }
    if (!validateForm()) return;
    setPending(true);
    try {
      await adminApi.put(`vehicles/${vehicleId}/pdp-specs`, {
        json: normalizedForSave,
      });
      const nextNotes = normalizedForSave.notes.join("\n");
      setDraft({
        specs: normalizedForSave,
        notesText: nextNotes,
        savedFingerprint: specsDirtyFingerprint(normalizedForSave, nextNotes),
      });
      setFieldErrors({});
      await syncAdmin();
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
          disabled={pending || !dbReady}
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
            error={fieldErrors.sectionTitle}
          >
            <Input
              value={specs.sectionTitle}
              onChange={(e) => {
                setSpecs((s) => ({ ...s, sectionTitle: e.target.value }));
                setFieldErrors((err) =>
                  clearAdminFieldError(err, "sectionTitle"),
                );
              }}
              className={adminInputClass(Boolean(fieldErrors.sectionTitle))}
            />
          </FieldGroup>
          <FieldGroup
            label="Tiêu đề phụ"
            required
            error={fieldErrors.subtitle}
          >
            <Input
              value={specs.subtitle}
              onChange={(e) => {
                setSpecs((s) => ({ ...s, subtitle: e.target.value }));
                setFieldErrors((err) => clearAdminFieldError(err, "subtitle"));
              }}
              className={adminInputClass(Boolean(fieldErrors.subtitle))}
            />
          </FieldGroup>
        </div>
      </FormSection>

      <FormSection
        title="Nhóm thông số"
        action={
          <Button type="button" size="sm" variant="outline" onClick={addGroup}>
            <Plus className="mr-1 size-4" />
            Thêm nhóm
          </Button>
        }
      >
        {specs.groups.length === 0 ? (
          <AdminFormEmptyState>Chưa có nhóm thông số.</AdminFormEmptyState>
        ) : null}

        <div className="space-y-4">
          {specs.groups.map((group, gi) => (
            <div
              key={group.id}
              className={cn(
                "flex overflow-hidden rounded-lg border border-[#e8edf3] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]",
                dropGroupIndex === gi && dragGroupIndex !== null
                  ? "ring-2 ring-[#075bc7]/30"
                  : null,
              )}
              onDragOver={(e) => {
                if (e.dataTransfer.types.includes(DND_GROUP)) {
                  e.preventDefault();
                  setDropGroupIndex(gi);
                }
              }}
              onDragLeave={() => {
                if (dropGroupIndex === gi) setDropGroupIndex(null);
              }}
              onDrop={(e) => {
                const raw = e.dataTransfer.getData(DND_GROUP);
                if (raw === "") return;
                e.preventDefault();
                const from = Number(raw);
                if (!Number.isNaN(from)) moveGroup(from, gi);
                setDragGroupIndex(null);
                setDropGroupIndex(null);
              }}
            >
              <aside className="flex w-12 shrink-0 items-center justify-center self-stretch border-r border-[#e8edf3] bg-[#f8fafc] px-1">
                <GroupDragRail
                  label={`Kéo để đổi thứ tự nhóm ${gi + 1}`}
                  onDragStart={(e) => {
                    e.dataTransfer.setData(DND_GROUP, String(gi));
                    e.dataTransfer.effectAllowed = "move";
                    setDragGroupIndex(gi);
                  }}
                  onDragEnd={() => {
                    setDragGroupIndex(null);
                    setDropGroupIndex(null);
                  }}
                />
              </aside>
              <div className="relative min-w-0 flex-1 p-3 pr-10">
                <AdminItemDeleteButton
                  label="Xóa nhóm"
                  onClick={() =>
                    ask({
                      title: "Xóa nhóm thông số?",
                      description:
                        "Toàn bộ dòng trong nhóm sẽ bị xóa. Chỉ có hiệu lực sau khi bạn bấm Lưu.",
                      onConfirm: () =>
                        setSpecs((s) => ({
                          ...s,
                          groups: s.groups.filter((_, i) => i !== gi),
                        })),
                    })
                  }
                />
                <div className="min-w-0">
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

              <div className="mt-4 space-y-2">
                {group.rows.map((row, ri) => (
                  <div
                    key={row.id}
                    className={cn(
                      "flex items-center gap-2 rounded-md border border-transparent py-1.5 pl-0.5 pr-0.5 sm:gap-3",
                      dropRowIndex === ri && dragRow?.gi === gi
                        ? "border-[#d4e8fc] bg-[#f7fbff]"
                        : null,
                    )}
                    onDragOver={(e) => {
                      if (e.dataTransfer.types.includes(DND_ROW)) {
                        e.preventDefault();
                        e.stopPropagation();
                        setDropRowIndex(ri);
                      }
                    }}
                    onDragLeave={() => {
                      if (dropRowIndex === ri) setDropRowIndex(null);
                    }}
                    onDrop={(e) => {
                      const raw = e.dataTransfer.getData(DND_ROW);
                      if (!raw) return;
                      e.preventDefault();
                      e.stopPropagation();
                      try {
                        const parsed = JSON.parse(raw) as { gi: number; ri: number };
                        if (parsed.gi === gi) moveRow(gi, parsed.ri, ri);
                      } catch {
                        /* ignore */
                      }
                      setDragRow(null);
                      setDropRowIndex(null);
                    }}
                  >
                    <RowDragHandle
                      label={`Kéo để đổi thứ tự dòng ${ri + 1}`}
                      onDragStart={(e) => {
                        e.stopPropagation();
                        e.dataTransfer.setData(
                          DND_ROW,
                          JSON.stringify({ gi, ri }),
                        );
                        e.dataTransfer.effectAllowed = "move";
                        setDragRow({ gi, ri });
                      }}
                      onDragEnd={() => {
                        setDragRow(null);
                        setDropRowIndex(null);
                      }}
                    />
                    <div className="grid min-w-0 flex-1 grid-cols-1 items-start gap-2 sm:grid-cols-[minmax(5.5rem,8rem)_minmax(0,1fr)] sm:gap-3">
                      <div className="min-w-0">
                        <Label className="text-sm font-medium">Nhãn</Label>
                        <Input
                          className="mt-1 h-10"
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
                      <div className="min-w-0">
                        <Label className="text-sm font-medium">Giá trị</Label>
                        <div className="mt-1">
                          <AutoResizeTextarea
                            value={row.value}
                            onChange={(value) =>
                              setSpecs((s) => {
                                const groups = [...s.groups];
                                const rows = [...groups[gi].rows];
                                rows[ri] = { ...rows[ri], value };
                                groups[gi] = { ...groups[gi], rows };
                                return { ...s, groups };
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>
                    <AdminItemDeleteButton
                      placement="inline"
                      label="Xóa dòng"
                      className="shrink-0"
                      onClick={() =>
                        ask({
                          title: "Xóa dòng thông số?",
                          description:
                            "Dòng này sẽ bị xóa khỏi form. Chỉ có hiệu lực sau khi bạn bấm Lưu.",
                          onConfirm: () =>
                            setSpecs((s) => {
                              const groups = [...s.groups];
                              groups[gi] = {
                                ...groups[gi],
                                rows: groups[gi].rows.filter((_, i) => i !== ri),
                              };
                              return { ...s, groups };
                            }),
                        })
                      }
                    />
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
            </div>
          ))}
        </div>
      </FormSection>

      <FormSection
        title="Lưu ý"
        titleHint="Nhập mỗi lưu ý trên 1 dòng (bấm Enter để xuống dòng)."
      >
        <Textarea
          className="min-h-[72px] resize-y bg-white font-mono text-sm"
          rows={3}
          value={notesText}
          onChange={(e) => setNotesText(e.target.value)}
          placeholder={"Dòng 1: lưu ý đầu\nDòng 2: lưu ý tiếp theo"}
        />
      </FormSection>
    </VehicleEditTabShell>
    {confirmDialog}
    </>
  );
}