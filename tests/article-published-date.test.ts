import assert from "node:assert/strict";
import test from "node:test";
import { formatExistingArticlePublishedDate } from "../src/features/blog/lib/article-published-date";

test("format uses the supplied canonical ISO instant and Vietnam's calendar day", () => {
  const utc = "2026-12-31T17:30:00.000Z";
  const display = formatExistingArticlePublishedDate(utc);
  assert.ok(display);
  assert.equal(display.iso, utc);
  const formatter = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    dateStyle: "medium",
  });
  assert.equal(display.label, formatter.format(new Date(utc)));
  assert.notEqual(display.label, new Intl.DateTimeFormat("vi-VN", {
    timeZone: "UTC", dateStyle: "medium",
  }).format(new Date(utc)));
});

test("unknown, malformed and noncanonical values never become invented dates", () => {
  for (const value of [
    null, undefined, "", "not a date", "1", "2026-12-28",
    "2026-02-31T00:00:00.000Z", "2026-12-28T00:00:00",
  ]) {
    assert.equal(formatExistingArticlePublishedDate(value), null);
  }
});
