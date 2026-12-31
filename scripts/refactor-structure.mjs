/**
 * One-shot folder restructure (no git commit). Run: node scripts/refactor-structure.mjs
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

/** @type {string[]} */
const SKIP_DIRS = new Set([
  "node_modules",
  ".next",
  ".git",
  "dist",
  "uploads",
  "backups",
]);

function ensureDirFor(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function moveFile(fromRel, toRel) {
  const from = path.join(root, fromRel);
  const to = path.join(root, toRel);
  if (!fs.existsSync(from)) {
    console.warn("skip missing:", fromRel);
    return null;
  }
  if (fs.existsSync(to)) {
    console.warn("skip exists:", toRel);
    return null;
  }
  ensureDirFor(to);
  fs.renameSync(from, to);
  return { fromRel, toRel };
}

function moveDir(fromRel, toRel) {
  const from = path.join(root, fromRel);
  const to = path.join(root, toRel);
  if (!fs.existsSync(from)) {
    console.warn("skip missing dir:", fromRel);
    return [];
  }
  if (fs.existsSync(to)) {
    console.warn("skip exists dir:", toRel);
    return [];
  }
  ensureDirFor(to);
  fs.renameSync(from, to);
  return [{ fromRel, toRel, isDir: true }];
}

function toImportAlias(rel) {
  const noExt = rel.replace(/^src\//, "").replace(/\.(tsx?|mjs)$/, "");
  return `@/${noExt}`;
}

function walk(dir, cb) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, cb);
    else if (/\.(ts|tsx|mjs|md|json)$/.test(ent.name)) cb(p);
  }
}

function applyReplacements(replacements) {
  const sorted = [...replacements].sort(
    (a, b) => b[0].length - a[0].length,
  );
  let files = 0;
  let touched = 0;
  walk(root, (filePath) => {
    if (filePath.includes("refactor-structure.mjs")) return;
    files++;
    let content = fs.readFileSync(filePath, "utf8");
    let changed = false;
    for (const [from, to] of sorted) {
      if (!content.includes(from)) continue;
      content = content.split(from).join(to);
      changed = true;
    }
    if (changed) {
      fs.writeFileSync(filePath, content);
      touched++;
    }
  });
  console.log(`import rewrite: ${touched}/${files} files`);
}

const moves = [];

// —— Frontend: feature slices (Ragenta-style) ——
moves.push(...moveDir("src/components/marketing", "src/features/marketing/components"));
moves.push(...moveDir("src/components/admin", "src/features/admin/components"));
moves.push(...moveDir("src/components/seo", "src/features/seo/components"));
moves.push(...moveDir("src/components/motion", "src/features/shared/components/motion"));

const adminHooks = [
  "use-admin-cursor-list.ts",
  "use-admin-mutation-sync.ts",
  "use-admin-notification-stream.ts",
  "use-admin-confirm.tsx",
];
for (const f of adminHooks) {
  const r = moveFile(`src/hooks/${f}`, `src/features/admin/hooks/${f}`);
  if (r) moves.push(r);
}
const rLandingHook = moveFile(
  "src/hooks/use-landing-queries.ts",
  "src/features/marketing/hooks/use-landing-queries.ts",
);
if (rLandingHook) moves.push(rLandingHook);
for (const f of ["use-mobile.ts", "use-debounced-value.ts", "use-mounted.ts"]) {
  const r = moveFile(`src/hooks/${f}`, `src/features/shared/hooks/${f}`);
  if (r) moves.push(r);
}

const marketingLib = [
  "site-hosts.ts",
  "seo-origin.ts",
  "seo-metadata.ts",
  "seo-site.ts",
  "landing-api-types.ts",
  "landing-api.ts",
  "landing-api-error.ts",
  "landing-api-client.ts",
  "landing-not-found.ts",
  "landing-prefetch.server.ts",
  "landing-home.ts",
  "landing-fallback.ts",
  "landing-queries.client.ts",
  "landing-query-keys.ts",
  "landing-site-settings.ts",
  "promo-themes.ts",
  "promo-theme-swatch.ts",
  "google-maps-embed.ts",
  "external-url.ts",
  "query-client.ts",
];
for (const f of marketingLib) {
  const r = moveFile(`src/lib/${f}`, `src/features/marketing/lib/${f}`);
  if (r) moves.push(r);
}

const vehicleLib = [
  "vehicle-detail-link.ts",
  "vehicle-pdp-hero-presets.ts",
  "media-upload-kind.ts",
  "resolve-vehicle-pdp-hero.ts",
  "pdp-skyline-media.ts",
  "vehicle-pdp-features-presets.ts",
  "vehicle-pdp-highlights-presets.ts",
  "vehicle-pdp-product-summary-presets.ts",
  "vehicle-pdp-hero-defaults.ts",
  "vehicle-pdp-warranty-content.ts",
  "vehicle-form-snapshot.ts",
  "vehicle-color-palette-seed-data.ts",
  "vehicle-color-palette.ts",
  "vehicle-colors.ts",
  "vehicle-pdp-admin-limits.ts",
  "pdp-responsive-image.ts",
  "vehicle-pdp-specs-presets.ts",
  "vehicle-pdp-motion.ts",
  "vehicle-pdp-hero-motion.ts",
  "vehicle-pdp-scroll.ts",
  "vehicle-pdp-icons.ts",
  "vehicle-pdp-summary-images.ts",
  "vehicle-pdp-price.ts",
  "vehicle-categories.ts",
];
for (const f of vehicleLib) {
  const r = moveFile(`src/lib/${f}`, `src/features/vehicles/lib/${f}`);
  if (r) moves.push(r);
}

const blogLib = [
  "article-content.ts",
  "markdown.tsx",
  "blog-view-policy.ts",
  "blog-cta.ts",
  "blog-form-snapshot.ts",
  "blog-blocks.ts",
  "legacy-md-to-html.ts",
];
for (const f of blogLib) {
  const r = moveFile(`src/lib/${f}`, `src/features/blog/lib/${f}`);
  if (r) moves.push(r);
}
moveDir("src/lib/tiptap", "src/features/blog/lib/tiptap");

const contactLib = [
  "contact-form-submit.ts",
  "contact-link.ts",
  "contact-device-id.ts",
];
for (const f of contactLib) {
  const r = moveFile(`src/lib/${f}`, `src/features/contact/lib/${f}`);
  if (r) moves.push(r);
}
moveDir("src/lib/form-schemas", "src/features/shared/lib/form-schemas");
moveFile("src/lib/actions/contact.ts", "src/features/contact/lib/actions/contact.ts");
moveFile("src/lib/actions/blog-view.ts", "src/features/blog/lib/actions/blog-view.ts");

const adminLib = [
  "admin-query.ts",
  "admin-api.ts",
  "admin-form-field-errors.ts",
  "auth-client.ts",
  "session.ts",
  "format-admin-date.ts",
  "rhf-admin.ts",
];
for (const f of adminLib) {
  const r = moveFile(`src/lib/${f}`, `src/features/admin/lib/${f}`);
  if (r) moves.push(r);
}

moveFile("src/lib/utils.ts", "src/features/shared/lib/utils.ts");
moveFile("src/lib/format.ts", "src/features/shared/lib/format.ts");

// —— Backend: api + modules (Ragenta-style) ——
moves.push(...moveDir("src/server/hono", "src/server/api"));
const authMove = moveFile("src/server/auth.ts", "src/server/auth/auth.ts");
if (authMove) moves.push(authMove);
const envMove = moveFile("src/server/lib/env.ts", "src/server/config/env.ts");
if (envMove) moves.push(envMove);

const sharedServerLib = [
  "app-url.ts",
  "redis-cache.ts",
  "rate-limit.ts",
  "admin-cursor.ts",
  "audit.ts",
  "ip-hash.ts",
  "slug.ts",
];
for (const f of sharedServerLib) {
  const r = moveFile(`src/server/lib/${f}`, `src/server/shared/${f}`);
  if (r) moves.push(r);
}

const vehicleServer = [
  "vehicle-pdp-specs-db.ts",
  "vehicle-pdp-summary-db.ts",
  "vehicle-pdp-highlights-db.ts",
  "vehicle-pdp-features-db.ts",
  "vehicle-color-palette-db.ts",
  "vehicle-color-palette-seed.ts",
  "vehicle-colors.ts",
  "public-vehicle-cache.ts",
];
for (const f of vehicleServer) {
  const r = moveFile(`src/server/lib/${f}`, `src/server/modules/vehicle/${f}`);
  if (r) moves.push(r);
}

const landingServer = [
  "landing-settings-db.ts",
  "media-entity-urls.ts",
  "revalidate-landing.ts",
  "marketing-route-cache.ts",
  "seo-sitemap-urls.ts",
];
for (const f of landingServer) {
  const r = moveFile(`src/server/lib/${f}`, `src/server/modules/landing/${f}`);
  if (r) moves.push(r);
}

moveFile(
  "src/server/lib/contact-submission.ts",
  "src/server/modules/contact/contact-submission.ts",
);
moveFile(
  "src/server/lib/admin-notifications.ts",
  "src/server/modules/notifications/admin-notifications.ts",
);
moveFile(
  "src/server/lib/admin-notification-inbox.ts",
  "src/server/modules/notifications/admin-notification-inbox.ts",
);
moveFile(
  "src/server/lib/cloud-backup-jobs.ts",
  "src/server/modules/backup/cloud-backup-jobs.ts",
);
moveFile(
  "src/server/lib/media-registry.ts",
  "src/server/modules/media/media-registry.ts",
);
moveFile(
  "src/server/lib/media-storage-delete.ts",
  "src/server/modules/media/media-storage-delete.ts",
);
moveFile(
  "src/server/lib/media-url-extract.ts",
  "src/server/modules/media/media-url-extract.ts",
);

const routeMoves = [
  [
    "src/server/api/routes/admin/vehicles.ts",
    "src/server/modules/vehicle/vehicle.admin.routes.ts",
  ],
  [
    "src/server/api/routes/admin/vehicle-color-palette.ts",
    "src/server/modules/vehicle/vehicle-color-palette.admin.routes.ts",
  ],
  [
    "src/server/api/routes/public/vehicles.ts",
    "src/server/modules/vehicle/vehicle.public.routes.ts",
  ],
  [
    "src/server/api/routes/admin/blog-posts.ts",
    "src/server/modules/blog/blog.admin.routes.ts",
  ],
  [
    "src/server/api/routes/public/blog.ts",
    "src/server/modules/blog/blog.public.routes.ts",
  ],
  [
    "src/server/api/routes/admin/contacts.ts",
    "src/server/modules/contact/contact.admin.routes.ts",
  ],
  [
    "src/server/api/routes/public/contact.ts",
    "src/server/modules/contact/contact.public.routes.ts",
  ],
  [
    "src/server/api/routes/admin/landing-settings.ts",
    "src/server/modules/landing/landing.admin.routes.ts",
  ],
  [
    "src/server/api/routes/public/site-settings.ts",
    "src/server/modules/landing/site-settings.public.routes.ts",
  ],
  [
    "src/server/api/routes/admin/promo.ts",
    "src/server/modules/promo/promo.admin.routes.ts",
  ],
  [
    "src/server/api/routes/public/promo.ts",
    "src/server/modules/promo/promo.public.routes.ts",
  ],
  [
    "src/server/api/routes/admin/notifications.ts",
    "src/server/modules/notifications/notifications.admin.routes.ts",
  ],
  [
    "src/server/api/routes/admin/uploads.ts",
    "src/server/modules/media/uploads.admin.routes.ts",
  ],
  [
    "src/server/api/routes/media.ts",
    "src/server/modules/media/media.routes.ts",
  ],
];

for (const [from, to] of routeMoves) {
  const r = moveFile(from, to);
  if (r) moves.push(r);
}

// Aggregate routers stay under api/
moveFile(
  "src/server/api/routes/admin/index.ts",
  "src/server/api/admin.router.ts",
);
moveFile(
  "src/server/api/routes/public/index.ts",
  "src/server/api/public.router.ts",
);

console.log("moves:", moves.filter(Boolean).length);

const replacements = [
  ["@/server/api/", "@/server/api/"],
  ["@/server/auth", "@/server/auth"],
  ["@/features/marketing/components/", "@/features/marketing/components/"],
  ["@/features/admin/components/", "@/features/admin/components/"],
  ["@/features/seo/components/", "@/features/seo/components/"],
  ["@/features/shared/components/motion/", "@/features/shared/components/motion/"],
  ["@/features/admin/hooks/use-admin-", "@/features/admin/hooks/use-admin-"],
  ["@/features/marketing/hooks/use-landing-queries", "@/features/marketing/hooks/use-landing-queries"],
  ["@/features/shared/hooks/use-mobile", "@/features/shared/hooks/use-mobile"],
  ["@/features/shared/hooks/use-debounced-value", "@/features/shared/hooks/use-debounced-value"],
  ["@/features/shared/hooks/use-mounted", "@/features/shared/hooks/use-mounted"],
  ["@/features/shared/lib/utils", "@/features/shared/lib/utils"],
  ["@/lib/format\"", "@/features/shared/lib/format\""],
  ["@/features/shared/lib/format'", "@/features/shared/lib/format'"],
  ["@/features/shared/lib/form-schemas/", "@/features/shared/lib/form-schemas/"],
  ["@/features/contact/lib/actions/contact", "@/features/contact/lib/actions/contact"],
  ["@/features/blog/lib/actions/blog-view", "@/features/blog/lib/actions/blog-view"],
  ["@/features/blog/lib/tiptap/", "@/features/blog/lib/tiptap/"],
  ["@/server/shared/env", "@/server/config/env"],
  ["@/server/shared/", "@/server/shared/"], // fallback; fixed by per-file below
];

for (const { fromRel, toRel } of moves.filter(Boolean)) {
  if (toRel.endsWith(".ts") || toRel.endsWith(".tsx")) {
    replacements.push([toImportAlias(fromRel), toImportAlias(toRel)]);
  }
}

// Fix wrong fallback for module paths (were under server/lib)
const modulePrefixFixes = [
  ["@/server/shared/vehicle-", "@/server/modules/vehicle/vehicle-"],
  ["@/server/modules/landing/landing-settings-db", "@/server/modules/landing/landing-settings-db"],
  ["@/server/modules/landing/lib/media-entity-urls", "@/server/modules/landing/lib/media-entity-urls"],
  ["@/server/modules/landing/lib/revalidate-landing", "@/server/modules/landing/lib/revalidate-landing"],
  ["@/server/modules/landing/lib/marketing-route-cache", "@/server/modules/landing/lib/marketing-route-cache"],
  ["@/server/modules/landing/lib/seo-sitemap-urls", "@/server/modules/landing/lib/seo-sitemap-urls"],
  ["@/server/modules/contact/contact-submission", "@/server/modules/contact/contact-submission"],
  ["@/server/modules/notifications/lib/admin-notifications", "@/server/modules/notifications/lib/admin-notifications"],
  [
    "@/server/modules/notifications/repositories/admin-notification-inbox",
    "@/server/modules/notifications/repositories/admin-notification-inbox",
  ],
  ["@/server/modules/backup/lib/cloud-backup-jobs", "@/server/modules/backup/lib/cloud-backup-jobs"],
  ["@/server/modules/media/lib/media-registry", "@/server/modules/media/lib/media-registry"],
  ["@/server/shared/media-storage-delete", "@/server/modules/media/lib/media-storage-delete"],
  ["@/server/modules/media/lib/media-url-extract", "@/server/modules/media/lib/media-url-extract"],
  ["@/server/modules/vehicle/lib/public-vehicle-cache", "@/server/modules/vehicle/lib/public-vehicle-cache"],
  ["@/server/modules/vehicle/vehicle-color-palette", "@/server/modules/vehicle/vehicle-color-palette"],
];
replacements.push(...modulePrefixFixes);

// Client lib bulk prefixes
const clientLibPrefixes = [
  ["@/features/marketing/lib/landing-", "@/features/marketing/lib/landing-"],
  ["@/features/marketing/lib/seo-", "@/features/marketing/lib/seo-"],
  ["@/features/marketing/lib/site-hosts", "@/features/marketing/lib/site-hosts"],
  ["@/features/marketing/lib/promo-theme", "@/features/marketing/lib/promo-theme"],
  ["@/features/marketing/lib/google-maps-embed", "@/features/marketing/lib/google-maps-embed"],
  ["@/features/marketing/lib/external-url", "@/features/marketing/lib/external-url"],
  ["@/features/marketing/lib/query-client", "@/features/marketing/lib/query-client"],
  ["@/features/vehicles/lib/vehicle-", "@/features/vehicles/lib/vehicle-"],
  ["@/features/vehicles/lib/resolve-vehicle-pdp-hero", "@/features/vehicles/lib/resolve-vehicle-pdp-hero"],
  ["@/features/vehicles/lib/pdp-", "@/features/vehicles/lib/pdp-"],
  ["@/features/vehicles/lib/media-upload-kind", "@/features/vehicles/lib/media-upload-kind"],
  ["@/features/blog/lib/blog-", "@/features/blog/lib/blog-"],
  ["@/features/blog/lib/article-content", "@/features/blog/lib/article-content"],
  ["@/features/blog/lib/markdown", "@/features/blog/lib/markdown"],
  ["@/features/blog/lib/legacy-md-to-html", "@/features/blog/lib/legacy-md-to-html"],
  ["@/features/contact/lib/contact-", "@/features/contact/lib/contact-"],
  ["@/features/admin/lib/admin-", "@/features/admin/lib/admin-"],
  ["@/features/admin/lib/auth-client", "@/features/admin/lib/auth-client"],
  ["@/features/admin/lib/session", "@/features/admin/lib/session"],
  ["@/features/admin/lib/rhf-admin", "@/features/admin/lib/rhf-admin"],
  ["@/features/admin/lib/format-admin-date", "@/features/admin/lib/format-admin-date"],
];
replacements.push(...clientLibPrefixes);

applyReplacements(replacements);

// Patch aggregate routers to import from modules
const adminRouterPath = path.join(root, "src/server/api/admin.router.ts");
const publicRouterPath = path.join(root, "src/server/api/public.router.ts");
const appPath = path.join(root, "src/server/api/app.ts");

if (fs.existsSync(adminRouterPath)) {
  let s = fs.readFileSync(adminRouterPath, "utf8");
  s = s
    .replace(/\.\/blog-posts/g, "@/server/modules/blog/routes/blog.admin.routes")
    .replace(/\.\/contacts/g, "@/server/modules/contact/routes/contact.admin.routes")
    .replace(/\.\/notifications/g, "@/server/modules/notifications/routes/notifications.admin.routes")
    .replace(/\.\/landing-settings/g, "@/server/modules/landing/routes/landing.admin.routes")
    .replace(/\.\/promo/g, "@/server/modules/promo/routes/promo.admin.routes")
    .replace(/\.\/uploads/g, "@/server/modules/media/routes/uploads.admin.routes")
    .replace(/\.\/vehicles/g, "@/server/modules/vehicle/routes/vehicle.admin.routes")
    .replace(
      /\.\/vehicle-color-palette/g,
      "@/server/modules/vehicle/routes/vehicle-color-palette.admin.routes",
    );
  s = s.replace(
    /from "\.\/([^"]+)"/g,
    (match, mod) => {
      if (mod.startsWith("@/")) return `from "${mod}"`;
      return match;
    },
  );
  // rewrite relative imports to absolute module paths
  const adminImports = `import { adminBlogPostsRouter } from "@/server/modules/blog/routes/blog.admin.routes";
import { adminContactsRouter } from "@/server/modules/contact/routes/contact.admin.routes";
import { adminNotificationsRouter } from "@/server/modules/notifications/routes/notifications.admin.routes";
import { adminLandingSettingsRouter } from "@/server/modules/landing/routes/landing.admin.routes";
import { adminPromoRouter } from "@/server/modules/promo/routes/promo.admin.routes";
import { adminUploadsRouter } from "@/server/modules/media/routes/uploads.admin.routes";
import { adminVehiclesRouter } from "@/server/modules/vehicle/routes/vehicle.admin.routes";
import { adminVehicleColorPaletteRouter } from "@/server/modules/vehicle/routes/vehicle-color-palette.admin.routes";`;
  s = s.replace(
    /import \{ adminBlogPostsRouter \} from [^\n]+[\s\S]*?import \{ adminVehicleColorPaletteRouter \} from [^\n]+;/,
    adminImports,
  );
  fs.writeFileSync(adminRouterPath, s);
}

if (fs.existsSync(publicRouterPath)) {
  const publicImports = `import { publicBlogRouter } from "@/server/modules/blog/routes/blog.public.routes";
import { publicContactRouter } from "@/server/modules/contact/routes/contact.public.routes";
import { publicPromoRouter } from "@/server/modules/promo/routes/promo.public.routes";
import { publicSiteSettingsRouter } from "@/server/modules/landing/routes/site-settings.public.routes";
import { publicVehiclesRouter } from "@/server/modules/vehicle/routes/vehicle.public.routes";`;
  let s = fs.readFileSync(publicRouterPath, "utf8");
  s = s.replace(
    /import \{ publicBlogRouter \} from [^\n]+[\s\S]*?import \{ publicVehiclesRouter \} from [^\n]+;/,
    publicImports,
  );
  fs.writeFileSync(publicRouterPath, s);
}

if (fs.existsSync(appPath)) {
  let s = fs.readFileSync(appPath, "utf8");
  s = s
    .replace("./routes/admin", "./admin.router")
    .replace("./routes/public", "./public.router")
    .replace("./routes/media", "@/server/modules/media/routes/media.routes")
    .replace(
      'import { mediaRouter } from "@/server/modules/media/routes/media.routes";',
      'import { mediaRouter } from "@/server/modules/media/routes/media.routes";',
    );
  if (!s.includes('from "@/server/modules/media/routes/media.routes"')) {
    s = s.replace(
      'import { mediaRouter } from "./routes/media";',
      'import { mediaRouter } from "@/server/modules/media/routes/media.routes";',
    );
  }
  s = s.replace(
    'import { adminRouter } from "./routes/admin";',
    'import { adminRouter } from "./admin.router";',
  );
  s = s.replace(
    'import { publicRouter } from "./routes/public";',
    'import { publicRouter } from "./public.router";',
  );
  fs.writeFileSync(appPath, s);
}

// tsconfig exclude legacy path update
const tsconfigPath = path.join(root, "tsconfig.json");
let ts = fs.readFileSync(tsconfigPath, "utf8");
ts = ts.replace(
  "src/components/admin/legacy",
  "src/features/admin/components/legacy",
);
fs.writeFileSync(tsconfigPath, ts);

console.log("done — run pnpm build to verify");