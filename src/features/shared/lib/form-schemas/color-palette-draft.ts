import { z } from "zod";

export const colorPaletteDraftSchema = z.object({
  colorKey: z.string().trim().min(1, "Nhập mã màu (vd. red)."),
  name: z.string().trim().min(1, "Nhập tên hiển thị."),
  colorCode: z
    .string()
    .trim()
    .refine(
      (value) => /^#?[0-9A-Fa-f]{6}$/.test(value),
      "Mã màu hex không hợp lệ.",
    ),
  sortOrder: z.number().int().min(0),
});

export type ColorPaletteDraftValues = z.infer<typeof colorPaletteDraftSchema>;