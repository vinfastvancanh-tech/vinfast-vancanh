import {
  pickHeroImage,
  resolveDefaultColorId,
} from "@/features/vehicles/lib/vehicle-colors";
import { resolveVinfastSourceUrl } from "@/features/vehicles/lib/vehicle-detail-link";
import { scheduleMediaClaim } from "@/server/modules/media/lib/media-registry";
import { collectVehicleImageUrls } from "@/server/modules/media/lib/media-url-extract";
import { revalidateLandingVehicles } from "@/server/modules/landing/lib/revalidate-landing";
import { logAdminAction } from "@/server/shared/audit";
import { slugify } from "@/server/shared/slug";
import type { z } from "zod";
import {
  vehicleBodySchema,
  vehiclePdpFeaturesBodySchema,
  vehiclePdpHighlightsBodySchema,
  vehiclePdpSpecsBodySchema,
  vehiclePdpSummaryBodySchema,
} from "../dto/vehicle.admin.dto";
import { listVehicleColorPalette } from "../repositories/vehicle-color-palette.repository";
import {
  materializeColorVariants,
  normalizeColorVariants,
  remapDefaultColorId,
} from "../lib/vehicle-colors";
import {
  loadVehiclePdpFeaturesAdmin,
  replaceVehiclePdpFeatures,
} from "../repositories/vehicle-pdp-features.repository";
import {
  loadVehiclePdpHighlightsAdmin,
  replaceVehiclePdpHighlights,
} from "../repositories/vehicle-pdp-highlights.repository";
import {
  loadVehiclePdpSpecsAdmin,
  replaceVehiclePdpSpecs,
} from "../repositories/vehicle-pdp-specs.repository";
import {
  loadVehiclePdpSummaryAdmin,
  replaceVehiclePdpSummary,
} from "../repositories/vehicle-pdp-summary.repository";
import { vehicleRepository, type VehicleRow } from "../repositories/vehicle.repository";

type VehicleBody = z.infer<typeof vehicleBodySchema>;
type PdpSummaryBody = z.infer<typeof vehiclePdpSummaryBodySchema>;
type PdpFeaturesBody = z.infer<typeof vehiclePdpFeaturesBodySchema>;
type PdpHighlightsBody = z.infer<typeof vehiclePdpHighlightsBodySchema>;
type PdpSpecsBody = z.infer<typeof vehiclePdpSpecsBodySchema>;

export class VehicleWriteError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "VehicleWriteError";
  }
}

export class PdpMigrationNotReadyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PdpMigrationNotReadyError";
  }
}

function vehicleRef(row: Pick<VehicleRow, "id" | "name" | "slug">) {
  return { id: row.id, name: row.name, slug: row.slug };
}

function scheduleVehicleMedia(row: Pick<VehicleRow, "id" | "heroImageSrc" | "gallery">) {
  scheduleMediaClaim(
    collectVehicleImageUrls({
      heroImageSrc: row.heroImageSrc,
      gallery: row.gallery,
    }),
    { type: "vehicle", id: row.id },
  );
}

async function buildVehicleWrite(body: VehicleBody) {
  const slug = body.slug ?? slugify(body.name);
  const palette = await listVehicleColorPalette({ activeOnly: true });
  if (palette.length === 0) {
    throw new VehicleWriteError(
      "Chưa có màu trong bảng setting. Thêm tại admin → Bảng màu.",
    );
  }
  const colorVariants = materializeColorVariants(
    body.name,
    slug,
    body.colorVariants ?? [],
    palette,
  );
  const defaultColorId = remapDefaultColorId(
    colorVariants,
    body.defaultColorId,
  );
  const heroImageSrc =
    body.heroImageSrc !== undefined && body.heroImageSrc !== null
      ? body.heroImageSrc.trim() || null
      : pickHeroImage(colorVariants, defaultColorId);
  return {
    name: body.name,
    slug: body.slug,
    category: body.category,
    priceWithBattery: body.priceWithBattery,
    priceRentBattery: body.priceRentBattery,
    gallery: colorVariants,
    defaultColorId,
    heroImageSrc,
    vinfastSourceUrl: resolveVinfastSourceUrl(body.vinfastSourceUrl, slug),
    specNote: body.specNote,
    catalogOnlyPriceLabel: body.catalogOnlyPriceLabel,
    isPublished: body.isPublished,
    sortOrder: body.sortOrder,
  };
}

export const vehicleAdminService = {
  list(params: Parameters<typeof vehicleRepository.listAdmin>[0]) {
    return vehicleRepository.listAdmin(params);
  },

  async getById(id: string) {
    const row = await vehicleRepository.findById(id);
    if (!row) return null;
    const palette = await listVehicleColorPalette({ activeOnly: false });
    return {
      ...row,
      colorVariants: normalizeColorVariants(
        row.gallery,
        row.heroImageSrc,
        palette,
      ),
    };
  },

  async create(body: VehicleBody, userId: string) {
    const slug = body.slug ?? slugify(body.name);
    const values = await buildVehicleWrite({ ...body, slug });
    const row = await vehicleRepository.create({ ...values, slug });
    await logAdminAction({
      userId,
      action: "create",
      entity: "vehicle",
      entityId: row.id,
    });
    revalidateLandingVehicles();
    scheduleVehicleMedia(row);
    return row;
  },

  async update(id: string, body: Partial<VehicleBody>, userId: string) {
    const existing = await vehicleRepository.findById(id);
    if (!existing) return null;

    let set: Record<string, unknown> = { updatedAt: new Date() };
    if (body.colorVariants) {
      const built = await buildVehicleWrite({
        name: body.name ?? existing.name,
        slug: body.slug ?? existing.slug,
        category: body.category ?? existing.category,
        priceWithBattery: body.priceWithBattery ?? existing.priceWithBattery,
        priceRentBattery:
          body.priceRentBattery !== undefined
            ? body.priceRentBattery
            : existing.priceRentBattery,
        colorVariants: body.colorVariants,
        defaultColorId:
          body.defaultColorId !== undefined
            ? body.defaultColorId
            : existing.defaultColorId,
        heroImageSrc:
          body.heroImageSrc !== undefined
            ? body.heroImageSrc
            : existing.heroImageSrc,
        vinfastSourceUrl:
          body.vinfastSourceUrl !== undefined
            ? body.vinfastSourceUrl
            : existing.vinfastSourceUrl,
        specNote:
          body.specNote !== undefined ? body.specNote : existing.specNote,
        catalogOnlyPriceLabel:
          body.catalogOnlyPriceLabel ?? existing.catalogOnlyPriceLabel,
        isPublished: body.isPublished ?? existing.isPublished,
        sortOrder: body.sortOrder ?? existing.sortOrder,
      });
      set = { ...built, updatedAt: new Date() };
    } else {
      const palette = await listVehicleColorPalette({ activeOnly: false });
      const colorVariants = normalizeColorVariants(
        existing.gallery,
        existing.heroImageSrc,
        palette,
      );
      const defaultColorId =
        body.defaultColorId !== undefined
          ? resolveDefaultColorId(colorVariants, body.defaultColorId)
          : existing.defaultColorId;
      const heroImageSrc =
        body.heroImageSrc !== undefined
          ? body.heroImageSrc?.trim() || null
          : existing.heroImageSrc;
      const {
        colorVariants: _cv,
        defaultColorId: _dc,
        vinfastSourceUrl: rawVinfastLink,
        ...scalar
      } = body;
      const linkSlug = body.slug ?? existing.slug;
      set = {
        ...scalar,
        ...(body.defaultColorId !== undefined ? { defaultColorId } : {}),
        ...(body.heroImageSrc !== undefined ? { heroImageSrc } : {}),
        ...(rawVinfastLink !== undefined
          ? {
              vinfastSourceUrl: resolveVinfastSourceUrl(
                rawVinfastLink,
                linkSlug,
              ),
            }
          : {}),
        updatedAt: new Date(),
      };
    }

    const row = await vehicleRepository.update(id, set);
    if (!row) return null;
    await logAdminAction({
      userId,
      action: "update",
      entity: "vehicle",
      entityId: id,
    });
    revalidateLandingVehicles();
    scheduleVehicleMedia(row);
    return row;
  },

  async remove(id: string, userId: string) {
    await vehicleRepository.delete(id);
    await logAdminAction({
      userId,
      action: "delete",
      entity: "vehicle",
      entityId: id,
    });
    revalidateLandingVehicles();
  },

  async getPdpSummary(id: string) {
    const row = await vehicleRepository.findById(id);
    if (!row) return null;
    const bundle = await loadVehiclePdpSummaryAdmin(id);
    return {
      vehicle: vehicleRef(row),
      summary: bundle.summary,
      dbReady: bundle.dbReady,
    };
  },

  async updatePdpSummary(id: string, body: PdpSummaryBody, userId: string) {
    const existing = await vehicleRepository.findById(id);
    if (!existing) return null;
    const bundle = await loadVehiclePdpSummaryAdmin(id);
    if (!bundle.dbReady) {
      throw new PdpMigrationNotReadyError(
        "Chưa chạy migration bảng summary. Chạy pnpm db:migrate.",
      );
    }
    await replaceVehiclePdpSummary(id, body);
    await logAdminAction({
      userId,
      action: "update",
      entity: "vehicle_pdp_summary",
      entityId: id,
    });
    revalidateLandingVehicles();
    const saved = await loadVehiclePdpSummaryAdmin(id);
    return { summary: saved.summary };
  },

  async getPdpFeatures(id: string) {
    const row = await vehicleRepository.findById(id);
    if (!row) return null;
    const bundle = await loadVehiclePdpFeaturesAdmin(id);
    return {
      vehicle: vehicleRef(row),
      features: bundle.features,
      dbReady: bundle.dbReady,
    };
  },

  async updatePdpFeatures(id: string, body: PdpFeaturesBody, userId: string) {
    const existing = await vehicleRepository.findById(id);
    if (!existing) return null;
    const bundle = await loadVehiclePdpFeaturesAdmin(id);
    if (!bundle.dbReady) {
      throw new PdpMigrationNotReadyError(
        "Chưa chạy migration bảng features. Chạy pnpm db:migrate.",
      );
    }
    await replaceVehiclePdpFeatures(id, body);
    await logAdminAction({
      userId,
      action: "update",
      entity: "vehicle_pdp_features",
      entityId: id,
    });
    revalidateLandingVehicles();
    const saved = await loadVehiclePdpFeaturesAdmin(id);
    return { features: saved.features };
  },

  async getPdpHighlights(id: string) {
    const row = await vehicleRepository.findById(id);
    if (!row) return null;
    const bundle = await loadVehiclePdpHighlightsAdmin(id);
    return {
      vehicle: vehicleRef(row),
      highlights: bundle.highlights,
      dbReady: bundle.dbReady,
    };
  },

  async updatePdpHighlights(
    id: string,
    body: PdpHighlightsBody,
    userId: string,
  ) {
    const existing = await vehicleRepository.findById(id);
    if (!existing) return null;
    const bundle = await loadVehiclePdpHighlightsAdmin(id);
    if (!bundle.dbReady) {
      throw new PdpMigrationNotReadyError(
        "Chưa chạy migration bảng highlights. Chạy pnpm db:migrate.",
      );
    }
    await replaceVehiclePdpHighlights(id, body);
    await logAdminAction({
      userId,
      action: "update",
      entity: "vehicle_pdp_highlights",
      entityId: id,
    });
    revalidateLandingVehicles();
    const saved = await loadVehiclePdpHighlightsAdmin(id);
    return { highlights: saved.highlights };
  },

  async getPdpSpecs(id: string) {
    const row = await vehicleRepository.findById(id);
    if (!row) return null;
    const bundle = await loadVehiclePdpSpecsAdmin(id);
    return {
      vehicle: vehicleRef(row),
      specs: bundle.specs,
      isPublished: bundle.isPublished,
      dbReady: bundle.dbReady,
    };
  },

  async updatePdpSpecs(id: string, body: PdpSpecsBody, userId: string) {
    const existing = await vehicleRepository.findById(id);
    if (!existing) return null;
    const bundle = await loadVehiclePdpSpecsAdmin(id);
    if (!bundle.dbReady) {
      throw new PdpMigrationNotReadyError(
        "Chưa chạy migration bảng thông số. Chạy pnpm db:migrate.",
      );
    }
    await replaceVehiclePdpSpecs(id, { ...body, isPublished: false });
    await logAdminAction({
      userId,
      action: "update",
      entity: "vehicle_pdp_specs",
      entityId: id,
    });
    revalidateLandingVehicles();
    const saved = await loadVehiclePdpSpecsAdmin(id);
    return {
      specs: saved.specs,
      isPublished: saved.isPublished,
    };
  },
};