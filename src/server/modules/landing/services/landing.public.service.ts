import { loadLandingSiteSettings } from "../repositories/landing-settings.repository";

export const landingPublicService = {
  getSiteSettings() {
    return loadLandingSiteSettings();
  },
};