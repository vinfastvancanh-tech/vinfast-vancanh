import { SITE_DEALER_NAME } from "@/features/marketing/lib/seo-site";
import { formatExistingArticlePublishedDate } from "../lib/article-published-date";

export function ArticleByline({
  publishedAt,
  viewCount,
}: {
  publishedAt: string | null | undefined;
  viewCount: number | null | undefined;
}) {
  const publication = formatExistingArticlePublishedDate(publishedAt);

  return (
    <>
      <p className="mt-2 text-sm text-muted-foreground">
        Đơn vị đăng tải: {SITE_DEALER_NAME}
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        {publication && (
          <>
            <time dateTime={publication.iso}>{publication.label}</time>{" · "}
          </>
        )}
        {new Intl.NumberFormat("vi-VN").format(viewCount ?? 0)} lượt xem
      </p>
    </>
  );
}
