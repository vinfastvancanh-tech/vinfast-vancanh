"use client";

import Link from "next/link";
import { useMemo } from "react";
import { FadeIn } from "@/features/shared/components/motion/fade-in";
import { useLandingBlogQuery } from "@/features/marketing/hooks/use-landing-queries";
import type { BlogSummary } from "@/features/marketing/lib/landing-api-types";
import { LANDING_HOME_BLOG_PREVIEW_LIMIT } from "@/features/marketing/lib/landing-home";

export function NewsPreview({ posts }: { posts: BlogSummary[] }) {
  const blogQuery = useLandingBlogQuery(LANDING_HOME_BLOG_PREVIEW_LIMIT, 0);
  const items = useMemo(() => {
    const fromQuery = blogQuery.data?.items;
    if (fromQuery && fromQuery.length > 0) return fromQuery;
    return posts;
  }, [posts, blogQuery.data?.items]);

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      id="tintuc"
      aria-labelledby="news-preview-title"
      className="mx-auto max-w-7xl scroll-mt-[calc(var(--site-header-offset,5.5rem)-var(--site-scroll-anchor-nudge))] px-4 py-14 sm:px-6 sm:py-16"
    >
      <FadeIn>
        <h2 id="news-preview-title" className="text-3xl font-bold">
          Nhịp sống xanh cùng VinFast
        </h2>
      </FadeIn>
      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {items.map((post, i) => (
          <FadeIn key={post.id} delay={i * 0.06}>
            <article className="rounded-lg border border-border p-5 transition hover:border-primary/40">
              {post.tags[0] ? (
                <p className="text-xs font-bold tracking-wide text-[#426895] uppercase">
                  {post.tags[0]}
                </p>
              ) : null}
              <h3 className="mt-2 text-lg leading-snug font-bold">
                <Link
                  href={`/tin-tuc/${post.slug}`}
                  className="hover:text-primary"
                >
                  {post.title}
                </Link>
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {post.excerpt}
              </p>
              <Link
                href={`/tin-tuc/${post.slug}`}
                className="mt-4 inline-block font-bold text-primary"
              >
                Đọc bài viết →
              </Link>
            </article>
          </FadeIn>
        ))}
      </div>
      <div className="mt-8">
        <Link href="/tin-tuc" className="font-bold text-primary underline">
          Xem tất cả tin tức
        </Link>
      </div>
    </section>
  );
}