import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { sanitizeArticleHtml } from "../src/features/blog/lib/article-content";
import { MarkdownArticle } from "../src/features/blog/lib/markdown";

const fixture = [
  '<a href="http://www.vinfastvancanh.vn/tin-tuc/a" rel="noopener noreferrer nofollow">InternalAbs</a>',
  '<a href="/#xe" rel="noopener noreferrer nofollow">InternalRel</a>',
  '<a href="https://example.org/a" rel="noopener noreferrer nofollow">External</a>',
  '<a href="/sponsored" rel="nofollow sponsored">Paid</a>',
  '<a href="/ugc" rel="nofollow ugc">Ugc</a>',
  '<a href="https://vinfastvancanh.vn.example.org" rel="nofollow">Lookalike</a>',
  '<a href="javascript:alert(1)" rel="nofollow">Unsafe</a>',
].join(" ");

function anchor(html: string, label: string) {
  const match = html.match(new RegExp('<a\\b[^>]*>' + label + '</a>'));
  assert.ok(match, label);
  return match[0];
}

function assertLinkPolicy(html: string) {
  assert.match(anchor(html, "InternalAbs"), /href="https:\/\/vinfastvancanh\.vn\/tin-tuc\/a"/);
  assert.match(anchor(html, "InternalRel"), /href="\/#xe"/);
  for (const label of ["InternalAbs", "InternalRel"]) {
    assert.doesNotMatch(anchor(html, label), /\bnofollow\b/i);
    assert.match(anchor(html, label), /\bnoopener\b/);
    assert.match(anchor(html, label), /\bnoreferrer\b/);
  }
  for (const label of ["External", "Paid", "Ugc", "Lookalike"]) {
    assert.match(anchor(html, label), /\bnofollow\b/i);
  }
  assert.doesNotMatch(anchor(html, "Unsafe"), /href="javascript:/i);
}

test("existing stored HTML: the public sanitizer fixes internal rel without loosening URI safety", () => {
  assertLinkPolicy(sanitizeArticleHtml("<p>" + fixture + "</p>"));
});

test("public article rendering: existing HTML and legacy Markdown both normalize links", () => {
  assertLinkPolicy(renderToStaticMarkup(createElement(MarkdownArticle, { content: "<p>" + fixture + "</p>" })));
  assertLinkPolicy(renderToStaticMarkup(createElement(MarkdownArticle, { content: "Article body\n\n" + fixture })));
});
