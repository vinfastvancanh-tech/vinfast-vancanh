/**
 * The URL of an existing article is an identity, not editable presentation data.
 * Slug is accepted on creation only. A future intentional URL move must use a
 * dedicated migration with a redirect and verification of the old URL.
 *
 * Do not mutate the caller's patch. This also protects draft/unpublish/republish
 * and stale clients, which may still send a slug in an ordinary PATCH.
 */
export function preserveBlogSlug<T extends object>(patch: T): Omit<T, "slug"> {
  const clean = { ...patch };
  delete (clean as { slug?: unknown }).slug;
  return clean;
}
