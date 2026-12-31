import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import Link from "next/link";
import { FadeIn } from "@/features/shared/components/motion/fade-in";
import { buildSeoMetadata } from "@/features/marketing/lib/seo-metadata";
import {
  SITE_NEWS_INDEX_DESCRIPTION,
  SITE_NEWS_INDEX_TITLE,
} from "@/features/marketing/lib/seo-site";
import type { BlogListResponse } from "@/features/marketing/lib/landing-api-types";
import { prefetchLandingBlogIndex } from "@/features/marketing/lib/landing-prefetch.server";
import { landingQueryKeys } from "@/features/marketing/lib/landing-query-keys";
import { getServerQueryClient } from "@/features/marketing/lib/query-client";

// CMS data (including the dealership hotline) and indexing policy are runtime-only.
// Avoid serving a build-time ISR fallback while the server cache regenerates.
export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildSeoMetadata({
    title: SITE_NEWS_INDEX_TITLE,
    description: SITE_NEWS_INDEX_DESCRIPTION,
    pathname: "/tin-tuc",
  });
}

const BLOG_INDEX_LIMIT = 24;

export default async function TinTucPage() {
  const queryClient = getServerQueryClient();
  await prefetchLandingBlogIndex(queryClient, BLOG_INDEX_LIMIT, 0);

  const blogData = queryClient.getQueryData<BlogListResponse>(
    landingQueryKeys.blog(BLOG_INDEX_LIMIT, 0),
  );
  const items = blogData?.items ?? [];

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <section aria-labelledby="news-index-title">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <FadeIn>
            <p className="text-xs font-extrabold tracking-[0.2em] text-primary uppercase">
              Tin tức
            </p>
            <h1 id="news-index-title" className="mt-2 text-4xl font-bold">
              {SITE_NEWS_INDEX_TITLE}
            </h1>
          </FadeIn>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {items.map((post) => (
              <article
                key={post.id}
                className="rounded-lg border border-border p-6 transition hover:border-primary/40"
              >
                <p className="text-xs font-bold text-[#426895] uppercase">
                  {post.tags.join(" · ")}
                </p>
                <h2 className="mt-2 text-xl font-bold">
                  <Link
                    href={`/tin-tuc/${post.slug}`}
                    className="hover:text-primary"
                  >
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-2 text-muted-foreground">{post.excerpt}</p>
              </article>
            ))}
          </div>
          {items.length === 0 && (
            <p className="mt-8 text-muted-foreground">Chưa có bài viết.</p>
          )}
        </div>
      </section>
    </HydrationBoundary>
  );
}