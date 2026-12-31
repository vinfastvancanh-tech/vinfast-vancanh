import { BlogPostForm } from "@/features/admin/components/blog-post-form";
import { requireAuth } from "@/features/admin/lib/session";
import { db } from "@/server/db/client";
import { blogPosts } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";

export default async function EditBlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAuth();
  const { id } = await params;
  const row = await db.query.blogPosts.findFirst({
    where: eq(blogPosts.id, id),
  });
  if (!row) notFound();
  return (
    <BlogPostForm
      initial={{
        id: row.id,
        title: row.title,
        excerpt: row.excerpt,
        bodyMd: row.bodyMd,
        coverImageSrc: row.coverImageSrc,
        status: row.status,
        tags: row.tags,
        ctaLabel: row.ctaLabel,
        ctaHref: row.ctaHref,
      }}
    />
  );
}