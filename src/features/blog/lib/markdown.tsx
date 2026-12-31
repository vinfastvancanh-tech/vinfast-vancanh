import Image from "next/image";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { normalizeArticleLinkRel, normalizeDealerLink } from "./article-links";
import {
  isArticleHtml,
  sanitizeArticleHtml,
} from "@/features/blog/lib/article-content";

const sanitizeSchema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "u", "span"],
  attributes: {
    ...defaultSchema.attributes,
    a: [...(defaultSchema.attributes?.a ?? []), "rel"],
    h1: [...(defaultSchema.attributes?.h1 ?? []), "class", "style"],
    h2: [...(defaultSchema.attributes?.h2 ?? []), "class", "style"],
    h3: [...(defaultSchema.attributes?.h3 ?? []), "class", "style"],
    p: [...(defaultSchema.attributes?.p ?? []), "class", "style"],
    span: ["style"],
    u: [],
    td: ["colspan", "rowspan", "style"],
    th: ["colspan", "rowspan", "style"],
    table: ["style"],
  },
};

export function MarkdownArticle({ content }: { content: string }) {
  if (isArticleHtml(content)) {
    const html = sanitizeArticleHtml(content);
    return (
      <div
        className="article-body article-html"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <div className="article-body">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema]]}
        components={{
          h1: ({ children }) => <h2>{children}</h2>,
          a: ({ node: _node, href, rel, ...props }) => {
            const normalizedHref = normalizeDealerLink(href);
            return (
              <a
                {...props}
                href={normalizedHref}
                rel={normalizeArticleLinkRel(href, rel)}
              />
            );
          },
          img: ({ src, alt }) => {
            if (!src || typeof src !== "string") return null;
            return (
              <span className="my-8 block overflow-hidden rounded-xl border border-[#e8edf3] bg-muted">
                <Image
                  src={src}
                  alt={alt ?? ""}
                  width={900}
                  height={500}
                  className="h-auto w-full object-contain"
                  unoptimized
                />
                {alt ? (
                  <span className="block px-4 py-2 text-center text-sm text-muted-foreground">
                    {alt}
                  </span>
                ) : null}
              </span>
            );
          },
          blockquote: ({ children }) => (
            <blockquote className="my-6 border-l-4 border-primary bg-[#eaf2fc] px-4 py-3 text-slate-700">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border border-[#e8edf3] bg-muted px-3 py-2 font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-[#e8edf3] px-3 py-2">{children}</td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}