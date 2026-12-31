/** Loại upload — mỗi mục admin map tới thư mục con trong `uploads/`. */
export const MEDIA_UPLOAD_KINDS = [
  "vehicle_hero",
  "vehicle_color",
  "vehicle_pdp_features",
  "vehicle_pdp_highlights",
  "blog_cover",
  "blog_inline",
  "landing_hero",
  "landing_about",
] as const;

export type MediaUploadKind = (typeof MEDIA_UPLOAD_KINDS)[number];

export type MediaUploadScope = "vehicle" | "blog" | "landing";

export function scopeForMediaKind(kind: MediaUploadKind): MediaUploadScope {
  if (kind.startsWith("blog_")) return "blog";
  if (kind.startsWith("landing_")) return "landing";
  return "vehicle";
}

/** Prefix path trên disk (không gồm upload id / tên file). */
export function folderForMediaKind(kind: MediaUploadKind): string {
  const map: Record<MediaUploadKind, string> = {
    vehicle_hero: "vehicles/hero",
    vehicle_color: "vehicles/colors",
    vehicle_pdp_features: "vehicles/pdp/features",
    vehicle_pdp_highlights: "vehicles/pdp/highlights",
    blog_cover: "blog/covers",
    blog_inline: "blog/inline",
    landing_hero: "landing/hero",
    landing_about: "landing/about",
  };
  return map[kind];
}

const KINDS_BY_ROUTE_SCOPE: Record<
  MediaUploadScope,
  readonly MediaUploadKind[]
> = {
  vehicle: [
    "vehicle_hero",
    "vehicle_color",
    "vehicle_pdp_features",
    "vehicle_pdp_highlights",
  ],
  blog: ["blog_cover", "blog_inline"],
  landing: ["landing_hero", "landing_about"],
};

export function isMediaKindAllowedForScope(
  kind: MediaUploadKind,
  scope: MediaUploadScope,
): boolean {
  return (KINDS_BY_ROUTE_SCOPE[scope] as readonly string[]).includes(kind);
}

export function parseMediaUploadKind(raw: unknown): MediaUploadKind | null {
  if (typeof raw !== "string") return null;
  return (MEDIA_UPLOAD_KINDS as readonly string[]).includes(raw)
    ? (raw as MediaUploadKind)
    : null;
}