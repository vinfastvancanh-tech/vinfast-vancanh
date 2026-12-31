ALTER TABLE "blog_posts" ADD COLUMN IF NOT EXISTS "cta_label" text;--> statement-breakpoint
ALTER TABLE "blog_posts" ADD COLUMN IF NOT EXISTS "cta_href" text;