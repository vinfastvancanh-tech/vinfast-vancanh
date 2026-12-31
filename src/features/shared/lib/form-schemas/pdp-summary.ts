import { z } from "zod";
import {
  PDP_SUMMARY_METRICS_MAX,
  PDP_SUMMARY_METRICS_MIN,
} from "@/features/vehicles/lib/vehicle-pdp-admin-limits";

const metricSchema = z.object({
  title: z.string(),
  value: z.string(),
  unit: z.string(),
});

export const pdpSummaryFormSchema = z
  .object({
    sectionTitle: z.string(),
    batteryBadge: z.enum(["swap", "dual"]),
    keyFeatures: z.array(metricSchema),
  })
  .superRefine((data, ctx) => {
    data.keyFeatures.forEach((row, index) => {
      const hasTitle = Boolean(row.title.trim());
      const hasValue = Boolean(row.value.trim());
      if (!hasTitle && !hasValue) return;
      if (!hasTitle) {
        ctx.addIssue({
          code: "custom",
          message: "Nhập tiêu đề.",
          path: ["keyFeatures", index, "title"],
        });
      }
      if (!hasValue) {
        ctx.addIssue({
          code: "custom",
          message: "Nhập giá trị.",
          path: ["keyFeatures", index, "value"],
        });
      }
    });
    const complete = data.keyFeatures.filter(
      (f) => f.title.trim() && f.value.trim(),
    ).length;
    if (complete < PDP_SUMMARY_METRICS_MIN) {
      ctx.addIssue({
        code: "custom",
        message: `Cần ít nhất ${PDP_SUMMARY_METRICS_MIN} chỉ số đầy đủ (tiêu đề + giá trị).`,
        path: ["keyFeatures"],
      });
    }
    if (complete > PDP_SUMMARY_METRICS_MAX) {
      ctx.addIssue({
        code: "custom",
        message: `Tối đa ${PDP_SUMMARY_METRICS_MAX} chỉ số.`,
        path: ["keyFeatures"],
      });
    }
  });

export type PdpSummaryFormValues = z.infer<typeof pdpSummaryFormSchema>;