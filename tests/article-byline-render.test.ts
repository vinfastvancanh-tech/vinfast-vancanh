import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticleByline } from "../src/features/blog/components/article-byline";

test("article byline identifies the actual publishing organization, not a claimed expert", () => {
  const html = renderToStaticMarkup(createElement(ArticleByline, {
    publishedAt: null,
    viewCount: 12,
  }));
  assert.match(html, /Đơn vị đăng tải: VinFast Vân Canh/);
  assert.match(html, /12 lượt xem/);
  assert.doesNotMatch(html, /Tác giả|Kiểm duyệt|Chuyên gia|<time/);
});

test("existing valid date uses a semantic ISO time and Ho Chi Minh time-zone formatting", () => {
  const publishedAt = "2026-12-31T17:30:00.000Z";
  const localDate = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    dateStyle: "medium",
  }).format(new Date(publishedAt));
  const html = renderToStaticMarkup(createElement(ArticleByline, {
    publishedAt,
    viewCount: 3,
  }));
  assert.ok(html.includes(`<time dateTime="${publishedAt}">${localDate}</time>`) ||
    html.includes(`<time datetime="${publishedAt}">${localDate}</time>`));
  assert.doesNotMatch(html, /Ngày xuất bản|Nguồn đối chiếu/);
});

test("missing and malformed date values do not emit a timestamp or substitute edit time", () => {
  for (const publishedAt of [undefined, null, "", "not a date"]) {
    const html = renderToStaticMarkup(createElement(ArticleByline, {
      publishedAt,
      viewCount: undefined,
    }));
    assert.match(html, /Đơn vị đăng tải: VinFast Vân Canh/);
    assert.match(html, /0 lượt xem/);
    assert.doesNotMatch(html, /<time|Invalid Date|Ngày xuất bản| · /);
  }
});
