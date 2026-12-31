import assert from "node:assert/strict";
import test from "node:test";
import { firstPublicationTimestamp } from "../src/server/modules/blog/lib/publication-time";

const oldDate = new Date("2026-12-06T02:00:00.000Z");
const editDate = new Date("2026-12-29T01:00:00.000Z");

test("first explicit draft to published transition records the event time", () => {
  assert.equal(firstPublicationTimestamp(
    { status: "draft", publishedAt: null },
    "published",
    editDate,
  ), editDate);
});

test("saving a published article's ALT, link or status never rewrites its original date", () => {
  for (const status of ["published", undefined]) {
    assert.equal(firstPublicationTimestamp(
      { status: "published", publishedAt: oldDate },
      status,
      editDate,
    ), undefined);
  }
});

test("a legacy published article without a known date is not backfilled on save", () => {
  for (const status of ["published", undefined, "draft"]) {
    assert.equal(firstPublicationTimestamp(
      { status: "published", publishedAt: null },
      status,
      editDate,
    ), undefined);
  }
});

test("draft editing or unpublishing does not create or overwrite a publication date", () => {
  for (const status of ["draft", undefined]) {
    for (const existing of [null, oldDate]) {
      assert.equal(firstPublicationTimestamp(
        { status: "draft", publishedAt: existing },
        status,
        editDate,
      ), undefined);
      assert.equal(firstPublicationTimestamp(
        { status: "published", publishedAt: existing },
        status,
        editDate,
      ), undefined);
    }
  }
});

test("republishing a draft with a known publication date preserves the date", () => {
  assert.equal(firstPublicationTimestamp(
    { status: "draft", publishedAt: oldDate },
    "published",
    editDate,
  ), undefined);
});

test("a subsequent save observing the first serialized publish keeps that first date", () => {
  const publishedAt = firstPublicationTimestamp(
    { status: "draft", publishedAt: null },
    "published",
    oldDate,
  );
  assert.equal(publishedAt, oldDate);
  assert.equal(firstPublicationTimestamp(
    { status: "published", publishedAt: publishedAt ?? null },
    "published",
    editDate,
  ), undefined);
});
