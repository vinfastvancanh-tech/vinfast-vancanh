import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const SKIP = new Set(["node_modules", ".next", ".git"]);

const pairs = [
  ["@/server/auth/auth/auth", "@/server/auth"],
  ["@/server/auth/auth\"", "@/server/auth\""],
  ["@/server/shared/admin-notification-inbox", "@/server/modules/notifications/repositories/admin-notification-inbox"],
  ["@/server/shared/admin-notifications", "@/server/modules/notifications/lib/admin-notifications"],
  ["@/server/shared/contact-submission", "@/server/modules/contact/contact-submission"],
  ["@/server/shared/media-registry", "@/server/modules/media/lib/media-registry"],
  ["@/server/shared/media-url-extract", "@/server/modules/media/lib/media-url-extract"],
  ["@/server/shared/cloud-backup-jobs", "@/server/modules/backup/lib/cloud-backup-jobs"],
  ["@/server/hono/", "@/server/api/"],
  ["@/server/lib/", "@/server/shared/"],
  ["@/components/marketing/", "@/features/marketing/components/"],
  ["@/components/admin/", "@/features/admin/components/"],
  ["@/components/seo/", "@/features/seo/components/"],
  ["@/components/motion/", "@/features/shared/components/motion/"],
  ["@/hooks/use-admin-", "@/features/admin/hooks/use-admin-"],
  ["@/hooks/use-landing-queries", "@/features/marketing/hooks/use-landing-queries"],
  ["@/hooks/use-mobile", "@/features/shared/hooks/use-mobile"],
  ["@/hooks/use-debounced-value", "@/features/shared/hooks/use-debounced-value"],
  ["@/hooks/use-mounted", "@/features/shared/hooks/use-mounted"],
  ["@/lib/utils", "@/features/shared/lib/utils"],
  ["@/lib/format\"", "@/features/shared/lib/format\""],
  ["@/lib/format'", "@/features/shared/lib/format'"],
  ["@/lib/form-schemas/", "@/features/shared/lib/form-schemas/"],
  ["@/lib/actions/contact", "@/features/contact/lib/actions/contact"],
  ["@/lib/actions/blog-view", "@/features/blog/lib/actions/blog-view"],
  ["@/lib/tiptap/", "@/features/blog/lib/tiptap/"],
  ["@/lib/landing-", "@/features/marketing/lib/landing-"],
  ["@/lib/seo-", "@/features/marketing/lib/seo-"],
  ["@/lib/site-hosts", "@/features/marketing/lib/site-hosts"],
  ["@/lib/promo-theme", "@/features/marketing/lib/promo-theme"],
  ["@/lib/google-maps-embed", "@/features/marketing/lib/google-maps-embed"],
  ["@/lib/external-url", "@/features/marketing/lib/external-url"],
  ["@/lib/query-client", "@/features/marketing/lib/query-client"],
  ["@/lib/vehicle-", "@/features/vehicles/lib/vehicle-"],
  ["@/lib/resolve-vehicle-pdp-hero", "@/features/vehicles/lib/resolve-vehicle-pdp-hero"],
  ["@/lib/pdp-", "@/features/vehicles/lib/pdp-"],
  ["@/lib/media-upload-kind", "@/features/vehicles/lib/media-upload-kind"],
  ["@/lib/blog-", "@/features/blog/lib/blog-"],
  ["@/lib/article-content", "@/features/blog/lib/article-content"],
  ["@/lib/markdown", "@/features/blog/lib/markdown"],
  ["@/lib/legacy-md-to-html", "@/features/blog/lib/legacy-md-to-html"],
  ["@/lib/contact-", "@/features/contact/lib/contact-"],
  ["@/lib/admin-", "@/features/admin/lib/admin-"],
  ["@/lib/auth-client", "@/features/admin/lib/auth-client"],
  ["@/lib/session", "@/features/admin/lib/session"],
  ["@/lib/rhf-admin", "@/features/admin/lib/rhf-admin"],
  ["@/lib/format-admin-date", "@/features/admin/lib/format-admin-date"],
];

const moduleFixes = [
  ["@/server/shared/vehicle-pdp-", "@/server/modules/vehicle/vehicle-pdp-"],
  ["@/server/shared/landing-settings-db", "@/server/modules/landing/landing-settings-db"],
  ["@/server/shared/media-entity-urls", "@/server/modules/landing/lib/media-entity-urls"],
  ["@/server/shared/revalidate-landing", "@/server/modules/landing/lib/revalidate-landing"],
  ["@/server/shared/marketing-route-cache", "@/server/modules/landing/lib/marketing-route-cache"],
  ["@/server/shared/seo-sitemap-urls", "@/server/modules/landing/lib/seo-sitemap-urls"],
  ["@/server/shared/public-vehicle-cache", "@/server/modules/vehicle/lib/public-vehicle-cache"],
  ["@/server/shared/vehicle-color-palette", "@/server/modules/vehicle/vehicle-color-palette"],
  ["@/server/shared/vehicle-colors", "@/server/modules/vehicle/lib/vehicle-colors"],
];

const all = [...pairs, ...moduleFixes].sort((a, b) => b[0].length - a[0].length);

function walk(dir, cb) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, cb);
    else if (/\.(ts|tsx|mjs)$/.test(ent.name)) cb(p);
  }
}

let n = 0;
walk(root, (file) => {
  if (file.includes("refactor-fix-imports")) return;
  let s = fs.readFileSync(file, "utf8");
  let changed = false;
  for (const [from, to] of all) {
    if (!s.includes(from)) continue;
    s = s.split(from).join(to);
    changed = true;
  }
  if (changed) {
    fs.writeFileSync(file, s);
    n++;
  }
});
console.log("fixed", n, "files");