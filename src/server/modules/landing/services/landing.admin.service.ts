import { scheduleMediaClaim } from "@/server/modules/media/lib/media-registry";
import { collectLandingMediaUrls } from "@/server/modules/media/lib/media-url-extract";
import type { z } from "zod";
import { landingSettingsPatchSchema } from "../dto/landing.dto";
import {
  loadLandingSiteSettings,
  upsertLandingSiteSettings,
} from "../repositories/landing-settings.repository";
import { revalidateLandingSiteSettings } from "../lib/revalidate-landing";

type Patch = z.infer<typeof landingSettingsPatchSchema>;

export const landingAdminService = {
  get() {
    return loadLandingSiteSettings();
  },

  async update(body: Patch) {
    const next = await upsertLandingSiteSettings(body);
    revalidateLandingSiteSettings();
    scheduleMediaClaim(
      collectLandingMediaUrls({
        heroSlides: next.heroSlides,
        aboutImageSrc: next.aboutImageSrc,
      }),
      { type: "landing_settings", id: "default" },
    );
    return next;
  },
};