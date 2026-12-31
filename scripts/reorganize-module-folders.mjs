/**
 * Nest server modules: controllers/, services/, repositories/, dto/, routes/, lib/
 * Run: node scripts/reorganize-module-folders.mjs
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const modulesRoot = path.join(root, "src/server/modules");

const moves = [
  // blog
  ["blog/blog.admin.controller.ts", "blog/controllers/blog.admin.controller.ts"],
  ["blog/blog.public.controller.ts", "blog/controllers/blog.public.controller.ts"],
  ["blog/blog.admin.service.ts", "blog/services/blog.admin.service.ts"],
  ["blog/blog.public.service.ts", "blog/services/blog.public.service.ts"],
  ["blog/blog.repository.ts", "blog/repositories/blog.repository.ts"],
  ["blog/blog.dto.ts", "blog/dto/blog.dto.ts"],
  ["blog/blog.admin.routes.ts", "blog/routes/blog.admin.routes.ts"],
  ["blog/blog.public.routes.ts", "blog/routes/blog.public.routes.ts"],

  // contact
  ["contact/contact.admin.controller.ts", "contact/controllers/contact.admin.controller.ts"],
  ["contact/contact.public.controller.ts", "contact/controllers/contact.public.controller.ts"],
  ["contact/contact.service.ts", "contact/services/contact.service.ts"],
  ["contact/contact.repository.ts", "contact/repositories/contact.repository.ts"],
  ["contact/contact.dto.ts", "contact/dto/contact.dto.ts"],
  ["contact/contact.admin.routes.ts", "contact/routes/contact.admin.routes.ts"],
  ["contact/contact.public.routes.ts", "contact/routes/contact.public.routes.ts"],

  // promo
  ["promo/promo.admin.controller.ts", "promo/controllers/promo.admin.controller.ts"],
  ["promo/promo.public.controller.ts", "promo/controllers/promo.public.controller.ts"],
  ["promo/promo.admin.service.ts", "promo/services/promo.admin.service.ts"],
  ["promo/promo.public.service.ts", "promo/services/promo.public.service.ts"],
  ["promo/promo.repository.ts", "promo/repositories/promo.repository.ts"],
  ["promo/promo.dto.ts", "promo/dto/promo.dto.ts"],
  ["promo/promo.admin.routes.ts", "promo/routes/promo.admin.routes.ts"],
  ["promo/promo.public.routes.ts", "promo/routes/promo.public.routes.ts"],

  // landing
  ["landing/landing.admin.controller.ts", "landing/controllers/landing.admin.controller.ts"],
  ["landing/landing.public.controller.ts", "landing/controllers/landing.public.controller.ts"],
  ["landing/landing.admin.service.ts", "landing/services/landing.admin.service.ts"],
  ["landing/landing.public.service.ts", "landing/services/landing.public.service.ts"],
  ["landing/landing-settings.repository.ts", "landing/repositories/landing-settings.repository.ts"],
  ["landing/landing.dto.ts", "landing/dto/landing.dto.ts"],
  ["landing/landing.admin.routes.ts", "landing/routes/landing.admin.routes.ts"],
  ["landing/site-settings.public.routes.ts", "landing/routes/site-settings.public.routes.ts"],
  ["landing/revalidate-landing.ts", "landing/lib/revalidate-landing.ts"],
  ["landing/media-entity-urls.ts", "landing/lib/media-entity-urls.ts"],
  ["landing/seo-sitemap-urls.ts", "landing/lib/seo-sitemap-urls.ts"],
  ["landing/marketing-route-cache.ts", "landing/lib/marketing-route-cache.ts"],

  // notifications
  ["notifications/notifications.admin.controller.ts", "notifications/controllers/notifications.admin.controller.ts"],
  ["notifications/notifications.admin.service.ts", "notifications/services/notifications.admin.service.ts"],
  ["notifications/notifications.admin.routes.ts", "notifications/routes/notifications.admin.routes.ts"],
  ["notifications/admin-notification-inbox.ts", "notifications/repositories/admin-notification-inbox.ts"],
  ["notifications/admin-notifications.ts", "notifications/lib/admin-notifications.ts"],

  // media
  ["media/uploads.admin.controller.ts", "media/controllers/uploads.admin.controller.ts"],
  ["media/uploads.admin.service.ts", "media/services/uploads.admin.service.ts"],
  ["media/uploads.admin.routes.ts", "media/routes/uploads.admin.routes.ts"],
  ["media/media.routes.ts", "media/routes/media.routes.ts"],
  ["media/media-registry.ts", "media/lib/media-registry.ts"],
  ["media/media-storage-delete.ts", "media/lib/media-storage-delete.ts"],
  ["media/media-url-extract.ts", "media/lib/media-url-extract.ts"],

  // backup
  ["backup/cloud-backup-jobs.ts", "backup/lib/cloud-backup-jobs.ts"],

  // vehicle
  ["vehicle/vehicle.admin.controller.ts", "vehicle/controllers/vehicle.admin.controller.ts"],
  ["vehicle/vehicle.public.controller.ts", "vehicle/controllers/vehicle.public.controller.ts"],
  ["vehicle/vehicle-color-palette.admin.controller.ts", "vehicle/controllers/vehicle-color-palette.admin.controller.ts"],
  ["vehicle/vehicle.admin.service.ts", "vehicle/services/vehicle.admin.service.ts"],
  ["vehicle/vehicle.public.service.ts", "vehicle/services/vehicle.public.service.ts"],
  ["vehicle/vehicle-color-palette.service.ts", "vehicle/services/vehicle-color-palette.service.ts"],
  ["vehicle/vehicle.repository.ts", "vehicle/repositories/vehicle.repository.ts"],
  ["vehicle/vehicle-pdp-specs.repository.ts", "vehicle/repositories/vehicle-pdp-specs.repository.ts"],
  ["vehicle/vehicle-pdp-summary.repository.ts", "vehicle/repositories/vehicle-pdp-summary.repository.ts"],
  ["vehicle/vehicle-pdp-features.repository.ts", "vehicle/repositories/vehicle-pdp-features.repository.ts"],
  ["vehicle/vehicle-pdp-highlights.repository.ts", "vehicle/repositories/vehicle-pdp-highlights.repository.ts"],
  ["vehicle/vehicle-color-palette.repository.ts", "vehicle/repositories/vehicle-color-palette.repository.ts"],
  ["vehicle/vehicle.admin.dto.ts", "vehicle/dto/vehicle.admin.dto.ts"],
  ["vehicle/vehicle-color-palette.dto.ts", "vehicle/dto/vehicle-color-palette.dto.ts"],
  ["vehicle/vehicle.admin.routes.ts", "vehicle/routes/vehicle.admin.routes.ts"],
  ["vehicle/vehicle.public.routes.ts", "vehicle/routes/vehicle.public.routes.ts"],
  ["vehicle/vehicle-color-palette.admin.routes.ts", "vehicle/routes/vehicle-color-palette.admin.routes.ts"],
  ["vehicle/vehicle-colors.ts", "vehicle/lib/vehicle-colors.ts"],
  ["vehicle/public-vehicle-cache.ts", "vehicle/lib/public-vehicle-cache.ts"],
  ["vehicle/vehicle-color-palette-seed.ts", "vehicle/lib/vehicle-color-palette-seed.ts"],
];

function toAlias(relFromModules) {
  const noExt = relFromModules.replace(/\.tsx?$/, "");
  return `@/server/modules/${noExt}`;
}

const replacements = [];

for (const [from, to] of moves) {
  const absFrom = path.join(modulesRoot, ...from.split("/"));
  const absTo = path.join(modulesRoot, ...to.split("/"));
  if (!fs.existsSync(absFrom)) {
    console.warn("missing", from);
    continue;
  }
  if (fs.existsSync(absTo)) {
    console.warn("exists", to);
    continue;
  }
  fs.mkdirSync(path.dirname(absTo), { recursive: true });
  fs.renameSync(absFrom, absTo);
  replacements.push([toAlias(from), toAlias(to)]);
}

replacements.sort((a, b) => b[0].length - a[0].length);

const SKIP = new Set(["node_modules", ".next", ".git"]);

function walk(dir, cb) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, cb);
    else if (/\.(ts|tsx|mjs|md)$/.test(ent.name)) cb(p);
  }
}

let n = 0;
walk(root, (file) => {
  if (file.includes("reorganize-module-folders")) return;
  let s = fs.readFileSync(file, "utf8");
  let changed = false;
  for (const [from, to] of replacements) {
    if (!s.includes(from)) continue;
    s = s.split(from).join(to);
    changed = true;
  }
  if (changed) {
    fs.writeFileSync(file, s);
    n++;
  }
});

// Fix relative imports inside modules (./foo -> correct depth)
const relFixes = [
  // controllers -> sibling layers
  [/from "\.\/blog\.admin\.service"/g, 'from "../services/blog.admin.service"'],
  [/from "\.\/blog\.admin\.dto"/g, 'from "../dto/blog.dto"'],
  [/from "\.\/blog\.dto"/g, 'from "../dto/blog.dto"'],
  [/from "\.\/blog\.admin\.controller"/g, 'from "../controllers/blog.admin.controller"'],
  [/from "\.\/blog\.public\.controller"/g, 'from "../controllers/blog.public.controller"'],
  [/from "\.\/blog\.repository"/g, 'from "../repositories/blog.repository"'],
  [/from "\.\/blog\.public\.service"/g, 'from "../services/blog.public.service"'],

  [/from "\.\/contact\.service"/g, 'from "../services/contact.service"'],
  [/from "\.\/contact\.dto"/g, 'from "../dto/contact.dto"'],
  [/from "\.\/contact\.repository"/g, 'from "../repositories/contact.repository"'],
  [/from "\.\/contact\.admin\.controller"/g, 'from "../controllers/contact.admin.controller"'],
  [/from "\.\/contact\.public\.controller"/g, 'from "../controllers/contact.public.controller"'],

  [/from "\.\/promo\.admin\.service"/g, 'from "../services/promo.admin.service"'],
  [/from "\.\/promo\.public\.service"/g, 'from "../services/promo.public.service"'],
  [/from "\.\/promo\.repository"/g, 'from "../repositories/promo.repository"'],
  [/from "\.\/promo\.dto"/g, 'from "../dto/promo.dto"'],
  [/from "\.\/promo\.admin\.controller"/g, 'from "../controllers/promo.admin.controller"'],
  [/from "\.\/promo\.public\.controller"/g, 'from "../controllers/promo.public.controller"'],

  [/from "\.\/landing\.admin\.service"/g, 'from "../services/landing.admin.service"'],
  [/from "\.\/landing\.public\.service"/g, 'from "../services/landing.public.service"'],
  [/from "\.\/landing\.dto"/g, 'from "../dto/landing.dto"'],
  [/from "\.\/landing-settings\.repository"/g, 'from "../repositories/landing-settings.repository"'],
  [/from "\.\/revalidate-landing"/g, 'from "../lib/revalidate-landing"'],
  [/from "\.\/landing\.admin\.controller"/g, 'from "../controllers/landing.admin.controller"'],
  [/from "\.\/landing\.public\.controller"/g, 'from "../controllers/landing.public.controller"'],

  [/from "\.\/notifications\.admin\.service"/g, 'from "../services/notifications.admin.service"'],
  [/from "\.\/admin-notifications"/g, 'from "../lib/admin-notifications"'],
  [/from "\.\/admin-notification-inbox"/g, 'from "../repositories/admin-notification-inbox"'],
  [/from "\.\/notifications\.admin\.controller"/g, 'from "../controllers/notifications.admin.controller"'],

  [/from "\.\/uploads\.admin\.service"/g, 'from "../services/uploads.admin.service"'],
  [/from "\.\/uploads\.admin\.controller"/g, 'from "../controllers/uploads.admin.controller"'],
  [/from "\.\/media-registry"/g, 'from "../lib/media-registry"'],

  [/from "\.\/vehicle\.admin\.service"/g, 'from "../services/vehicle.admin.service"'],
  [/from "\.\/vehicle\.public\.service"/g, 'from "../services/vehicle.public.service"'],
  [/from "\.\/vehicle-color-palette\.service"/g, 'from "../services/vehicle-color-palette.service"'],
  [/from "\.\/vehicle\.repository"/g, 'from "../repositories/vehicle.repository"'],
  [/from "\.\/vehicle\.admin\.dto"/g, 'from "../dto/vehicle.admin.dto"'],
  [/from "\.\/vehicle-color-palette\.dto"/g, 'from "../dto/vehicle-color-palette.dto"'],
  [/from "\.\/vehicle\.admin\.controller"/g, 'from "../controllers/vehicle.admin.controller"'],
  [/from "\.\/vehicle\.public\.controller"/g, 'from "../controllers/vehicle.public.controller"'],
  [/from "\.\/vehicle-color-palette\.admin\.controller"/g, 'from "../controllers/vehicle-color-palette.admin.controller"'],
  [/from "\.\/vehicle-pdp-specs\.repository"/g, 'from "../repositories/vehicle-pdp-specs.repository"'],
  [/from "\.\/vehicle-pdp-summary\.repository"/g, 'from "../repositories/vehicle-pdp-summary.repository"'],
  [/from "\.\/vehicle-pdp-features\.repository"/g, 'from "../repositories/vehicle-pdp-features.repository"'],
  [/from "\.\/vehicle-pdp-highlights\.repository"/g, 'from "../repositories/vehicle-pdp-highlights.repository"'],
  [/from "\.\/vehicle-color-palette\.repository"/g, 'from "../repositories/vehicle-color-palette.repository"'],
  [/from "\.\/vehicle-colors"/g, 'from "../lib/vehicle-colors"'],
  [/from "\.\/public-vehicle-cache"/g, 'from "../lib/public-vehicle-cache"'],
];

walk(modulesRoot, (file) => {
  let s = fs.readFileSync(file, "utf8");
  let changed = false;
  for (const [re, rep] of relFixes) {
    if (re.test(s)) {
      s = s.replace(re, rep);
      changed = true;
    }
  }
  if (changed) fs.writeFileSync(file, s);
});

console.log("moved", replacements.length, "files; updated", n, "paths globally");