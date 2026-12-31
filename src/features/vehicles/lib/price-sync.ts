import { z } from "zod";

const priceVnd = z.number().int().min(1_000_000).max(300_000_000);
const feeVnd = z.number().int().min(0).max(30_000_000).nullable();

export const publicPriceRowSchema = z.strictObject({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100),
  priceWithBatteryVnd: priceVnd,
  priceRentBatteryVnd: priceVnd.nullable(),
  registrationFeeWithBatteryVnd: feeVnd,
  registrationFeeRentBatteryVnd: feeVnd,
}).superRefine((row, ctx) => {
  if (row.priceRentBatteryVnd != null && row.priceRentBatteryVnd > row.priceWithBatteryVnd) {
    ctx.addIssue({code:"custom",path:["priceRentBatteryVnd"],message:"Giá thuê pin không được lớn hơn giá kèm pin."});
  }
  if (row.priceRentBatteryVnd == null && row.registrationFeeRentBatteryVnd != null) {
    ctx.addIssue({code:"custom",path:["registrationFeeRentBatteryVnd"],message:"Không có phương án thuê pin."});
  }
});

export const publicPriceImportSchema = z.strictObject({
  asOfDate: z.iso.date(),
  rows: z.array(publicPriceRowSchema).min(1).max(200),
}).superRefine((data, ctx) => {
  const seen = new Set<string>();
  for (const [i, row] of data.rows.entries()) {
    if (seen.has(row.slug)) ctx.addIssue({code:"custom",path:["rows",i,"slug"],message:"Mã xe bị trùng."});
    seen.add(row.slug);
  }
});

export const publicPriceApplySchema = z.strictObject({
  data: publicPriceImportSchema,
  previewHash: z.string().regex(/^[a-f0-9]{64}$/),
});

export type PublicPriceImport = z.infer<typeof publicPriceImportSchema>;
export type PublicPriceRow = z.infer<typeof publicPriceRowSchema>;

export type ExistingPriceRow = {
  slug: string;
  name: string;
  priceWithBattery: string;
  priceRentBattery: string | null;
  isPublished: boolean;
  updatedAt: Date;
};

export type PricePreviewRow = PublicPriceRow & {
  name: string;
  oldWithBatteryVnd: number;
  oldRentBatteryVnd: number | null;
  changed: boolean;
  currentVersion: string;
};

export function priceToMillions(value: number): string {
  return (value / 1_000_000).toString();
}

export function buildPricePreview(data: PublicPriceImport, current: ExistingPriceRow[]) {
  const bySlug = new Map(current.map((v) => [v.slug, v]));
  const rows: PricePreviewRow[] = [];
  const missing: string[] = [];
  const hidden: string[] = [];
  const invalid: string[] = [];
  for (const row of [...data.rows].sort((a, b) => a.slug.localeCompare(b.slug))) {
    const old = bySlug.get(row.slug);
    if (!old) { missing.push(row.slug); continue; }
    if (!old.isPublished) { hidden.push(row.slug); continue; }
    const oldWithBatteryVnd = Math.round(Number(old.priceWithBattery) * 1_000_000);
    const oldRentBatteryVnd = old.priceRentBattery == null ? null : Math.round(Number(old.priceRentBattery) * 1_000_000);
    if (!Number.isFinite(oldWithBatteryVnd) || oldWithBatteryVnd <= 0 ||
        (oldRentBatteryVnd !== null && (!Number.isFinite(oldRentBatteryVnd) || oldRentBatteryVnd <= 0))) {
      invalid.push(row.slug); continue;
    }
    rows.push({...row, name:old.name,oldWithBatteryVnd,oldRentBatteryVnd,
      changed: oldWithBatteryVnd !== row.priceWithBatteryVnd || oldRentBatteryVnd !== row.priceRentBatteryVnd,
      currentVersion: old.updatedAt.toISOString()});
  }
  return {asOfDate:data.asOfDate,rows,missing,hidden,invalid,
    canApply: !missing.length && !hidden.length && !invalid.length,
    changeCount:rows.filter(r=>r.changed).length};
}

export type PricePreview = ReturnType<typeof buildPricePreview> & {previewHash: string};
