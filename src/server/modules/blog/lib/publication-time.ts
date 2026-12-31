/**
 * Only a first, explicitly requested draft -> published transition can set a
 * publication timestamp. Saving an existing article (including its ALT or
 * links) must never rewrite publication history. A legacy published row with
 * a missing date remains unknown; a known date survives unpublish/republish.
 *
 * This returns a patch value, not a backfill or a replacement for a known date.
 */
export function firstPublicationTimestamp(
  current: { status: string; publishedAt: Date | null },
  requestedStatus: string | undefined,
  now: Date,
): Date | undefined {
  if (
    requestedStatus === "published" &&
    current.status === "draft" &&
    current.publishedAt === null
  ) {
    return now;
  }
  return undefined;
}
