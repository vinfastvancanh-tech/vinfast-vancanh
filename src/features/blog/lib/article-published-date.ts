/**
 * The public blog API serializes an existing publication timestamp with
 * Date.toISOString(). Do not substitute updatedAt, createdAt, or a body date.
 * A missing or noncanonical timestamp stays absent.
 */
export function formatExistingArticlePublishedDate(
  value: string | null | undefined,
): { iso: string; label: string } | null {
  if (!value) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  const iso = date.toISOString();
  if (iso !== value) return null;
  return {
    iso,
    label: new Intl.DateTimeFormat("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
      dateStyle: "medium",
    }).format(date),
  };
}
