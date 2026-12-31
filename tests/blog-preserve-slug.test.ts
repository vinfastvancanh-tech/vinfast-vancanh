import assert from "node:assert/strict";
import test from "node:test";
import { preserveBlogSlug } from "../src/server/modules/blog/lib/preserve-blog-slug";

const slug = "original-stable-url";
const edited = "unwanted-replacement";
const date = new Date("2026-12-29T00:48:17.268Z");

test("category-only patch cannot replace an existing canonical URL", () => {
  assert.deepEqual({slug, ...preserveBlogSlug({tags: ["So sánh"],slug: edited})}, {slug,tags:["So sánh"]});
});
test("full edit preserves old URL, publication metadata and all normal edits", () => {
  const patch = {slug: edited, title:"Tiêu đề mới", excerpt:"Tóm tắt", bodyMd:"<p>Nội dung</p>", status:"published", tags:["So sánh"], updatedAt:date};
  const {slug: ignored, ...expected} = patch;
  assert.deepEqual(preserveBlogSlug(patch),expected);
  assert.equal(patch.slug,ignored);
  assert.equal(preserveBlogSlug(patch).updatedAt,date);
});
test("cover-only patch stays cover-only", () => {
  const patch = {coverImageSrc:"/api/media/blog/covers/fixture/cover.jpg"};
  assert.deepEqual(preserveBlogSlug(patch),patch);
});
test("unpublish and republish requests cannot modify slug", () => {
  for(const status of ["draft","published"]) {
    assert.deepEqual(preserveBlogSlug({slug:edited,status}),{status});
  }
});
test("empty or undefined slug changes are removed without modifying other fields", () => {
  for(const value of ["",undefined,null,edited]) {
    const patch = {slug:value, featuredRank:null, ctaHref:null};
    assert.deepEqual(preserveBlogSlug(patch),{featuredRank:null,ctaHref:null});
    assert.equal(patch.slug,value);
  }
});
test("a slug-only update with service timestamp is reduced to timestamp", () => {
  assert.deepEqual(preserveBlogSlug({slug:edited,updatedAt:date}),{updatedAt:date});
});
