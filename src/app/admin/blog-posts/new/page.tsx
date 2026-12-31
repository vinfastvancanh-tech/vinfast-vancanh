import { BlogPostForm } from "@/features/admin/components/blog-post-form";
import { requireAuth } from "@/features/admin/lib/session";

export default async function NewBlogPostPage() {
  await requireAuth();
  return <BlogPostForm />;
}