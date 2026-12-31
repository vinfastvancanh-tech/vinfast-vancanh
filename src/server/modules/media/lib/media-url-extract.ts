/** URL ảnh admin/media (proxy, uploads local, hoặc absolute). */
const MEDIA_URL =
  /(?:https?:\/\/[^\s"'<>]+)?(?:\/api\/media\/[^\s"'<>]+|\/uploads\/[^\s"'<>]+)/gi;

export function extractImageUrlsFromMarkdown(md: string): string[] {
  const urls = new Set<string>();
  const imageMd = /!\[[^\]]*]\(([^)]+)\)/g;
  let m: RegExpExecArray | null;
  while ((m = imageMd.exec(md)) !== null) {
    const raw = m[1].trim().split(/\s/)[0] ?? "";
    if (raw) urls.add(raw);
  }
  for (const match of md.matchAll(MEDIA_URL)) {
    if (match[0]) urls.add(match[0]);
  }
  return [...urls];
}

export function collectVehicleImageUrls(input: {
  heroImageSrc?: string | null;
  gallery?: { imageSrc?: string | null }[] | null;
}): string[] {
  const urls = new Set<string>();
  if (input.heroImageSrc?.trim()) urls.add(input.heroImageSrc.trim());
  for (const v of input.gallery ?? []) {
    if (v.imageSrc?.trim()) urls.add(v.imageSrc.trim());
  }
  return [...urls];
}

export function collectLandingMediaUrls(input: {
  heroSlides?: { imageSrc?: string }[];
  aboutImageSrc?: string | null;
}): string[] {
  const urls = new Set<string>();
  for (const s of input.heroSlides ?? []) {
    if (s.imageSrc?.trim()) urls.add(s.imageSrc.trim());
  }
  if (input.aboutImageSrc?.trim()) urls.add(input.aboutImageSrc.trim());
  return [...urls];
}