import { z } from "zod";
import { BLOG_CATEGORIES } from "@/features/blog/lib/blog-blocks";

export const blogMetaFormSchema = z.object({
  title: z.string().trim().min(1, "Nhập tiêu đề hiển thị trên danh sách tin."),
  excerpt: z.string().trim().min(1, "Nhập mô tả ngắn."),
  status: z.enum(["draft", "published"]),
  category: z.enum(BLOG_CATEGORIES),
});

export type BlogMetaFormValues = z.infer<typeof blogMetaFormSchema>;