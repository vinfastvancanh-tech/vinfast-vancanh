import { validBlogCover } from "@/features/blog/lib/blog-cover";
import { z } from "zod";

export const blogPostBodySchema = z.object({
  title: z.string().min(1),
  slug: z.string().optional(),
  excerpt: z.string().min(1),
  bodyMd: z.string().optional(),
  coverImageSrc: z.string().max(3000).refine(validBlogCover).optional().nullable(),
  status: z.enum(["draft", "published"]).optional(),
  tags: z.array(z.string()).optional(),
  ctaLabel: z.string().nullable().optional(),
  ctaHref: z.string().nullable().optional(),
  featuredRank: z.number().nullable().optional(),
});

export const blogAdminListQuerySchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(20),
  cursor: z.string().optional(),
  search: z.string().optional(),
  status: z.string().optional(),
});

export const blogPublicListQuerySchema = z.object({
  limit: z.coerce.number().min(1).max(50).default(12),
  offset: z.coerce.number().min(0).default(0),
  search: z.string().optional(),
});