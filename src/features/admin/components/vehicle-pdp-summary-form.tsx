"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useMemo } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { useHydratedTabDraft } from "@/features/admin/components/vehicle-edit-draft";
import { toast } from "sonner";
import {
  adminFieldInputClass,
  adminListCardClass,
  AdminItemDeleteButton,
  AdminListItemHeader,
  FieldGroup,
  FormSection,
  VehicleEditTabShell,
  vehicleEditFooterButtonClass,
  adminInputClass,
} from "@/features/admin/components/vehicle-admin-form-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdminConfirm } from "@/features/admin/hooks/use-admin-confirm";
import { adminApi } from "@/features/admin/lib/admin-api";
import {
  pdpSummaryFormSchema,
  type PdpSummaryFormValues,
} from "@/features/shared/lib/form-schemas/pdp-summary";
import { PDP_SUMMARY_METRICS_MAX } from "@/features/vehicles/lib/vehicle-pdp-admin-limits";
import type { VehiclePdpSummaryDbSlice } from "@/features/vehicles/lib/vehicle-pdp-product-summary-presets";
import { rhfAdminSubmitOptions } from "@/features/admin/lib/rhf-admin";
import { useAdminMutationSync } from "@/features/admin/hooks/use-admin-mutation-sync";

type VehiclePdpSummaryFormProps = {
  vehicleId: string;
  vehicleName: string;
  vehicleSlug: string;
  isPublished: boolean;
  initialSummary: VehiclePdpSummaryDbSlice;
  dbReady: boolean;
};

function emptyMetric(): PdpSummaryFormValues["keyFeatures"][number] {
  return { title: "", value: "", unit: "" };
}

type SummaryDraft = {
  savedFingerprint: string;
};

function buildFormValues(
  initial: VehiclePdpSummaryDbSlice,
): PdpSummaryFormValues {
  return {
    sectionTitle: initial.sectionTitle ?? "",
    batteryBadge: initial.batteryBadge,
    keyFeatures:
      initial.keyFeatures.length > 0
        ? [...initial.keyFeatures]
        : [emptyMetric()],
  };
}

export function VehiclePdpSummaryForm({
  vehicleId,
  vehicleName,
  vehicleSlug,
  isPublished,
  initialSummary,
  dbReady,
}: VehiclePdpSummaryFormProps) {
  const [meta, setMeta] = useHydratedTabDraft<SummaryDraft>("pdp-summary", () => ({
    savedFingerprint: JSON.stringify(buildFormValues(initialSummary)),
  }));

  const form = useForm<PdpSummaryFormValues>({
    resolver: zodResolver(pdpSummaryFormSchema),
    defaultValues: buildFormValues(initialSummary),
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "keyFeatures",
  });

  const values = form.watch();
  const { errors, isSubmitting } = form.formState;
  const { ask, confirmDialog } = useAdminConfirm();
  const syncAdmin = useAdminMutationSync();

  const previewHref = `/xe/${vehicleSlug}#pdp-product-summary`;
  const isDirty =
    JSON.stringify(values) !== meta.savedFingerprint;

  const normalized = useMemo((): VehiclePdpSummaryDbSlice | null => {
    const metrics = values.keyFeatures
      .map((f) => ({
        title: f.title.trim(),
        value: f.value.trim(),
        unit: f.unit.trim(),
      }))
      .filter((f) => f.title && f.value);
    if (metrics.length < 1) return null;
    return {
      sectionTitle: values.sectionTitle.trim(),
      batteryBadge: values.batteryBadge,
      keyFeatures: metrics,
    };
  }, [values]);

  async function onSubmit(data: PdpSummaryFormValues) {
    if (!dbReady) {
      toast.error("Chạy pnpm db:migrate trước khi lưu.");
      return;
    }
    const metrics = data.keyFeatures
      .map((f) => ({
        title: f.title.trim(),
        value: f.value.trim(),
        unit: f.unit.trim(),
      }))
      .filter((f) => f.title && f.value);
    const payload: VehiclePdpSummaryDbSlice = {
      sectionTitle: data.sectionTitle.trim(),
      batteryBadge: data.batteryBadge,
      keyFeatures: metrics,
    };
    try {
      await adminApi.put(`vehicles/${vehicleId}/pdp-summary`, {
        json: payload,
      });
      const fingerprint = JSON.stringify(data);
      setMeta({ savedFingerprint: fingerprint });
      form.reset(data);
      await syncAdmin();
      toast.success("Đã lưu chỉ số tóm tắt.");
    } catch {
      toast.error("Không lưu được. Kiểm tra dữ liệu và thử lại.");
    }
  }

  const metricsRootError =
    typeof errors.keyFeatures?.message === "string"
      ? errors.keyFeatures.message
      : undefined;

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
            onClick={form.handleSubmit(
              onSubmit,
              rhfAdminSubmitOptions.onInvalid,
            )}
            disabled={isSubmitting || !normalized}
          >
            {isSubmitting ? "Đang lưu…" : "Lưu"}
          </Button>
        }
      >
        <form
          onSubmit={form.handleSubmit(
            onSubmit,
            rhfAdminSubmitOptions.onInvalid,
          )}
        >
          <FormSection>
            <FieldGroup
              label="Tiêu đề chính"
              controlId="pdp-summary-section-title"
            >
              <Input
                id="pdp-summary-section-title"
                className={adminFieldInputClass}
                {...form.register("sectionTitle")}
              />
            </FieldGroup>
          </FormSection>

          <FormSection
            title="Chỉ số (cột dưới giá)"
            error={metricsRootError}
            action={
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={fields.length >= PDP_SUMMARY_METRICS_MAX}
                onClick={() => append(emptyMetric())}
              >
                <Plus className="mr-1 size-4" />
                Thêm chỉ số
              </Button>
            }
          >
            <div className="space-y-3">
              {fields.map((field, index) => (
                <div key={field.id} className={adminListCardClass}>
                  <AdminItemDeleteButton
                    label="Xóa chỉ số"
                    disabled={fields.length <= 1}
                    onClick={() =>
                      ask({
                        title: "Xóa chỉ số này?",
                        description:
                          "Chỉ số sẽ bị xóa khỏi danh sách. Chỉ có hiệu lực sau khi bạn bấm Lưu.",
                        onConfirm: () => remove(index),
                      })
                    }
                  />
                  <AdminListItemHeader label={`Chỉ số ${index + 1}`} />
                  <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,2fr)_minmax(0,3fr)] lg:gap-3">
                    <FieldGroup
                      label="Tiêu đề"
                      className="min-w-0"
                      labelClassName="text-sm"
                      required
                      error={errors.keyFeatures?.[index]?.title?.message}
                      controlId={`pdp-metric-${index}-title`}
                    >
                      <Input
                        id={`pdp-metric-${index}-title`}
                        className={adminInputClass(
                          Boolean(errors.keyFeatures?.[index]?.title),
                        )}
                        {...form.register(`keyFeatures.${index}.title`)}
                      />
                    </FieldGroup>
                    <FieldGroup
                      label="Giá trị"
                      className="min-w-0"
                      labelClassName="text-sm"
                      required
                      error={errors.keyFeatures?.[index]?.value?.message}
                      controlId={`pdp-metric-${index}-value`}
                    >
                      <Input
                        id={`pdp-metric-${index}-value`}
                        className={adminInputClass(
                          Boolean(errors.keyFeatures?.[index]?.value),
                        )}
                        {...form.register(`keyFeatures.${index}.value`)}
                      />
                    </FieldGroup>
                    <FieldGroup
                      label="Đơn vị"
                      className="min-w-0"
                      labelClassName="text-sm"
                      controlId={`pdp-metric-${index}-unit`}
                    >
                      <Input
                        id={`pdp-metric-${index}-unit`}
                        className={adminFieldInputClass}
                        {...form.register(`keyFeatures.${index}.unit`)}
                      />
                    </FieldGroup>
                  </div>
                </div>
              ))}
            </div>
          </FormSection>
        </form>
      </VehicleEditTabShell>
      {confirmDialog}
    </>
  );
}