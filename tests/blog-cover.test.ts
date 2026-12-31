import assert from "node:assert/strict";
import { blogFormBodyFingerprint } from "../src/features/blog/lib/blog-form-snapshot";
import test from "node:test";
import { buildArticleSeoMetadata } from "../src/features/blog/lib/article-seo-metadata";
import {
  promotedBlogCover, readBlogCover, writeBlogCover,
} from "../src/features/blog/lib/blog-cover";
import { seoCanonicalPath } from "../src/features/marketing/lib/seo-origin";
import { blogPostBodySchema } from "../src/server/modules/blog/dto/blog.dto";

const staging = "/api/media/_staging/blog/covers/fixture/cover.jpg";
const permanent = staging.replace("_staging/", "");
const alt = "Cửa hàng Vân Canh – Ảnh #2 (50% & +)";
const post = { slug: "tin-thu", title: "Bài thử", excerpt: "Tóm tắt" };
const patch = blogPostBodySchema.partial();

test("a cover-only PATCH retains Vietnamese ALT through media promotion", () => {
  const value = writeBlogCover(staging, "  " + alt + " ");
  assert.deepEqual(patch.parse({ coverImageSrc: value }), { coverImageSrc: value });
  assert.deepEqual(readBlogCover(value), { src: staging, alt });
  const moved = promotedBlogCover(value, new Map([[staging, permanent]]));
  assert.deepEqual(readBlogCover(moved), { src: permanent, alt });
  assert.equal(promotedBlogCover(moved, new Map([[staging, permanent]])), moved);
  assert.equal(patch.safeParse({ coverImageSrc: moved }).success, true);
});

test("unchanged, removed, legacy and invalid covers stay distinct", () => {
  assert.deepEqual(patch.parse({}), {});
  assert.deepEqual(patch.parse({ coverImageSrc: null }), { coverImageSrc: null });
  assert.equal(writeBlogCover(null, alt), null);
  assert.deepEqual(readBlogCover("/old.jpg"), { src: "/old.jpg", alt: "" });
  assert.equal(readBlogCover(permanent + "#vf-alt-v1=%ZZ").alt, "");
  for (const value of [
    staging, writeBlogCover(staging, "  "), writeBlogCover(staging, "a".repeat(201)),
    writeBlogCover("https://example.org/image.jpg", alt),
    writeBlogCover(staging.replace("cover.jpg", "../cover.jpg"), alt),
    writeBlogCover(staging.replace(".jpg", ".svg"), alt),
  ]) assert.equal(patch.safeParse({ coverImageSrc: value }).success, false);
});

test("OG and Twitter use absolute URLs and the exact editorial ALT", () => {
  const meta = buildArticleSeoMetadata({ ...post, coverImage: permanent, coverImageAlt: alt });
  const expected = [{ url: seoCanonicalPath(permanent), alt }];
  assert.deepEqual(meta.openGraph?.images, expected);
  assert.deepEqual(meta.twitter?.images, expected);
  assert.equal(meta.alternates?.canonical, seoCanonicalPath("/tin-tuc/tin-thu"));
});

test("only the branded social fallback is used for posts without a cover", () => {
  const meta = buildArticleSeoMetadata({ ...post, coverImage: null, coverImageAlt: "old" });
  const image = { url: seoCanonicalPath("/assets/article-share.png"), alt: "Logo VinFast Vân Canh" };
  assert.deepEqual(meta.openGraph?.images, [{ ...image, width: 1200, height: 630 }]);
  assert.deepEqual(meta.twitter?.images, [image]);
});

test("an editor trailing node does not turn a cover-only edit into an article rewrite", () => {
  const html = "<p>Giữ nguyên.</p><h2>Tiêu đề</h2>";
  const original = blogFormBodyFingerprint(html);
  assert.equal(blogFormBodyFingerprint(html + "<p></p>"), original);
  assert.notEqual(blogFormBodyFingerprint(html + "<p>Nội dung mới</p>"), original);
});
