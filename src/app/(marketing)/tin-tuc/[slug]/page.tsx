import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogPostCtaLink } from "@/features/marketing/components/blog-post-cta-link";
import { BlogPostViewTracker } from "@/features/marketing/components/blog-post-view-tracker";
import { JsonLdArticle } from "@/features/seo/components/json-ld";
import { MarkdownArticle } from "@/features/blog/lib/markdown";
import { ArticleByline } from "@/features/blog/components/article-byline";
import { getPublicBlogPost, getPublicVehicles } from "@/features/marketing/lib/landing-api";
import { findArticleVehicles, normalizeDealerLink } from "@/features/blog/lib/article-links";
import { vehiclePdpPath } from "@/features/vehicles/lib/vehicle-detail-link";
import { notFoundIfLandingMissing } from "@/features/marketing/lib/landing-not-found";
import { buildArticleSeoMetadata } from "@/features/blog/lib/article-seo-metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await getPublicBlogPost(slug);
    if (!post) return { title: "Bài viết" };
    return buildArticleSeoMetadata(post);
  } catch {
    return { title: "Bài viết" };
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let post: Awaited<ReturnType<typeof getPublicBlogPost>> | null = null;
  try {
    post = await getPublicBlogPost(slug);
  } catch (error) {
    notFoundIfLandingMissing(error);
  }
  if (!post) notFound();

  const catalogue = await getPublicVehicles().catch(() => null);
  const relatedVehicles = findArticleVehicles(post.title, catalogue?.items ?? []);

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <JsonLdArticle post={post} />
      <BlogPostViewTracker slug={slug} />
      <Link href="/tin-tuc" className="text-sm font-semibold text-primary">
        ← Tin tức
      </Link>
      <p className="mt-6 text-xs font-bold text-[#426895] uppercase">
        {post.tags.join(" · ")}
      </p>
      <h1 id="blog-post-title" className="mt-2 text-4xl font-bold leading-tight">
        {post.title}
      </h1>
      <p className="mt-4 text-lg text-muted-foreground">{post.excerpt}</p>
      <ArticleByline publishedAt={post.publishedAt} viewCount={post.viewCount} />
      {post.coverImage && post.coverImageAlt ? (
        <Image
          src={post.coverImage}
          alt={post.coverImageAlt}
          width={1200}
          height={630}
          sizes="(max-width: 768px) 100vw, 720px"
          className="mt-6 h-auto w-full rounded-lg"
        />
      ) : null}
      <div className="mt-10">
        <MarkdownArticle content={post.bodyMd} />
      </div>
      {post.ctaLabel && post.ctaHref ? (
        <p className="mt-8">
          <BlogPostCtaLink href={normalizeDealerLink(post.ctaHref)}>
            {post.ctaLabel === "Tư vấn Feliz hoặc Evo" ? "Nhận tư vấn tại VinFast Vân Canh" : post.ctaLabel}
          </BlogPostCtaLink>
        </p>
      ) : null}
      <nav aria-label="Khám phá xe và nhận tư vấn" className="mt-10 rounded-xl border border-[#e8edf3] bg-muted p-5">
        {relatedVehicles.length > 0 && (
          <>
            <h2 className="text-xl font-bold">Mẫu xe trong bài viết</h2>
            <ul className="mt-3 space-y-2">
              {relatedVehicles.map((vehicle) => (
                <li key={vehicle.slug}>
                  <Link href={vehiclePdpPath(vehicle.slug)} className="font-semibold text-primary underline underline-offset-2">
                    Xem thông tin {vehicle.name}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className={relatedVehicles.length > 0 ? "mt-4 flex flex-wrap gap-x-5 gap-y-2" : "flex flex-wrap gap-x-5 gap-y-2"}>
          <Link href="/#xe" className="font-semibold text-primary underline underline-offset-2">Xem danh mục xe máy điện</Link>
          <Link href="/#lienhe" className="font-semibold text-primary underline underline-offset-2">Liên hệ VinFast Vân Canh</Link>
        </div>
      </nav>
    </article>
  );
}