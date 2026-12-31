import test from "node:test";
import assert from "node:assert/strict";
import { blogPreviewBody, blogPreviewImageSrc } from "../src/features/blog/lib/blog-preview";

test("image preview allows dealer assets and staged media", () => {
  assert.equal(blogPreviewImageSrc("/api/media/_staging/blog/covers/x/cover.jpg"), "/api/media/_staging/blog/covers/x/cover.jpg");
  assert.equal(blogPreviewImageSrc("https://vinfastvancanh.vn/assets/a.webp"), "/assets/a.webp");
  assert.equal(blogPreviewImageSrc("https://admin.vinfastvancanh.vn/api/media/blog/inline/123/a.png"), "/api/media/blog/inline/123/a.png");
});

test("preview rejects remote, credentials, protocols, non-image and ambiguous URLs", () => {
  for (const url of [
    "https://evil.example/image.png", "//evil.example/x.png",
    "https://vinfastvancanh.vn.evil.example/x.png", "https://user@vinfastvancanh.vn/assets/x.png",
    "/api/contacts", "/api/media/../x.png", "/api/media/%2e%2e/x.png",
    "/api/media/x.png?key=secret", "data:image/png;base64,x", "/api/media/a.svg",
    "/assets\\evil.png", " /assets/x.png", "http://vinfastvancanh.vn/assets/x.png",
  ]) assert.equal(blogPreviewImageSrc(url), null, url);
});

test("unsaved HTML displays safe headings, table, styles and local image but never navigates", () => {
  const out = blogPreviewBody('<h1>Chưa lưu</h1><p style="text-align:center;color:red">Việt Nam <strong>xe điện</strong></p><table><tbody><tr><td>A</td></tr></tbody></table><p><a href="/xe/evo" target="_blank">Xe Evo</a> và nội dung</p><img src="/api/media/blog/inline/x.jpg" alt="xe"><img src="https://third.example/image.png"><script>alert(1)</script>');
  assert.match(out, /<h2>Chưa lưu<\/h2>/);
  assert.match(out, /style="text-align:center"/);
  assert.match(out, /<strong>xe điện<\/strong>/);
  assert.match(out, /<td>A<\/td>/);
  assert.match(out, /<a title="\/xe\/evo">Xe Evo<\/a>/);
  assert.match(out, /src="\/api\/media\/blog\/inline\/x.jpg"/);
  assert.doesNotMatch(out, /href=|target=|third\.example|<script|color:red/);
});

test("legacy markdown, fixed CTA, and no executable content", () => {
  const out = blogPreviewBody("# Tiêu đề\n\n**Nội dung**\n\n[Liên hệ](/#lienhe)");
  assert.match(out, /<h2>Tiêu đề<\/h2>/);
  assert.match(out, /<strong>Nội dung<\/strong>/);
  assert.doesNotMatch(out, /Liên hệ|href=/);
  assert.doesNotMatch(blogPreviewBody('<p onclick="alert(1)" class="fixed inset-0">X<a href="javascript:alert(1)">Y</a></p>'), /onclick=|href=|fixed|inset-0|javascript:/);
});
