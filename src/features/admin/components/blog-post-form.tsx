"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  EntityContainer,
  EntityHeader,
} from "@/features/admin/components/entity-components";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  AdminLabeledField,
  adminInputClass,
} from "@/features/admin/components/admin-labeled-field";
import { BlogCoverField } from "@/features/admin/components/blog/blog-cover-field";
import { readBlogCover, writeBlogCover } from "@/features/blog/lib/blog-cover";
import { BlogPostCtaFields } from "@/features/admin/components/blog/blog-post-cta-fields";
import { BlogPreviewModal } from "@/features/admin/components/blog/blog-preview-modal";
import { UnsavedChangesGuard } from "@/features/admin/components/unsaved-changes-guard";
import { useAdminMutationSync } from "@/features/admin/hooks/use-admin-mutation-sync";
import {
  blogMetaFormSchema,
  type BlogMetaFormValues,
} from "@/features/shared/lib/form-schemas/blog-meta";
import {
  rhfAdminSubmitOptions,
  rhfScrollToFirstError,
} from "@/features/admin/lib/rhf-admin";
import { cn } from "cn";
import { sanitizeArticleHtml } from "@/features/blog/lib/article-content";
import {
  normalizeBlogCtaHref,
  splitBlogBodyCta,
  stripEmbeddedBlogCta,
} from "@/features/blog/lib/blog-cta";
import { BLOG_CATEGORIES, type BlogCategory } from "@/features/blog/lib/blog-blocks";
import {
  blogFormBodyFingerprint,
  createBlogFormSnapshot,
  snapshotsEqual,
} from "@/features/blog/lib/blog-form-snapshot";
import {
  DEFAULT_BLOG_CTA_LABEL,
  DEFAULT_BLOG_LINK_HREF,
} from "@/features/contact/lib/contact-link";
import { adminApi } from "@/features/admin/lib/admin-api";

const WordBlogEditor = dynamic(
  () =>
    import("@/features/admin/components/blog/word-blog-editor").then(
      (m) => m.WordBlogEditor,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[480px] w-full rounded-lg border border-[#e8edf3] bg-[#fcfcfd] p-4">
        <Skeleton className="mb-3 h-9 w-full max-w-md" />
        <Skeleton className="mb-4 h-8 w-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[92%]" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[85%]" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[78%]" />
        </div>
      </div>
    ),
  },
);

export function BlogPostForm({
  initial,
}: {
  initial?: {
    id?: string;
    title: string;
    excerpt: string;
    bodyMd: string;
    coverImageSrc?: string | null;
    status: string;
    tags: string[];
    ctaLabel?: string | null;
    ctaHref?: string | null;
  };
}) {
  const router = useRouter();
  const syncAdmin = useAdminMutationSync();
  const initialCategory =
    (initial?.tags?.[0] as BlogCategory | undefined) ?? BLOG_CATEGORIES[0];

  const initialCta = useMemo(() => {
    const fromBody = splitBlogBodyCta(initial?.bodyMd ?? "");
    return {
      body: fromBody.body,
      label: DEFAULT_BLOG_CTA_LABEL,
      href: DEFAULT_BLOG_LINK_HREF,
    };
  }, [initial?.bodyMd]);

  const metaForm = useForm<BlogMetaFormValues>({
    resolver: zodResolver(blogMetaFormSchema),
    defaultValues: {
      title: initial?.title ?? "",
      excerpt: initial?.excerpt ?? "",
      status: (initial?.status ?? "draft") as "draft" | "published",
      category: initialCategory,
    },
  });
  const meta = metaForm.watch();
  const metaErrors = metaForm.formState.errors;
  const [bodyHtml, setBodyHtml] = useState(initialCta.body);
  const [bodyError, setBodyError] = useState<string | undefined>();
  const ctaLabel = DEFAULT_BLOG_CTA_LABEL;
  const ctaHref = DEFAULT_BLOG_LINK_HREF;
  const [pending, setPending] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const previewButtonRef = useRef<HTMLButtonElement>(null);
  const [cover, setCover] = useState(() => readBlogCover(initial?.coverImageSrc));
  const [savedCover, setSavedCover] = useState(initial?.coverImageSrc ?? null);
  const [coverError, setCoverError] = useState<string>();
  const [uploading, setUploading] = useState(false);
  const editorBootRef = useRef(false);
  const [baseline, setBaseline] = useState(() =>
    createBlogFormSnapshot({
      title: initial?.title ?? "",
      excerpt: initial?.excerpt ?? "",
      status: initial?.status ?? "draft",
      category: initialCategory,
      bodyHtml: initialCta.body,
      ctaLabel: initialCta.label,
      ctaHref: initialCta.href,
    }),
  );

  const entityId = useMemo(
    () => initial?.id ?? (meta.title.slice(0, 40) || "bai-viet"),
    [initial?.id, meta.title],
  );

  const onEditorChange = useCallback((html: string) => {
    setBodyHtml(html);
    if (!editorBootRef.current) {
      editorBootRef.current = true;
      setBaseline((prev) => ({
        ...prev,
        body: blogFormBodyFingerprint(html),
      }));
    }
  }, []);

  const currentSnapshot = useMemo(
    () =>
      createBlogFormSnapshot({
        title: meta.title,
        excerpt: meta.excerpt,
        status: meta.status,
        category: meta.category,
        bodyHtml,
        ctaLabel,
        ctaHref,
      }),
    [meta, bodyHtml, ctaLabel, ctaHref],
  );

  const coverImageSrc = writeBlogCover(cover.src, cover.alt);
  const coverChanged = coverImageSrc !== savedCover;
  const contentChanged = !snapshotsEqual(currentSnapshot, baseline);
  const isDirty = contentChanged || coverChanged || uploading;

  async function save(metaValues: BlogMetaFormValues) {
    if (uploading || pending) return;
    if (coverChanged && cover.src && !cover.alt.trim()) {
      setCoverError("Nhập mô tả ảnh bìa trước khi lưu.");
      document.getElementById("blog-cover-alt")?.focus();
      return;
    }
    const coverOnly = Boolean(initial?.id && coverChanged && !contentChanged);
    const cleaned = stripEmbeddedBlogCta(sanitizeArticleHtml(bodyHtml));
    if (!coverOnly && !cleaned.replace(/<[^>]+>/g, "").trim()) {
      setBodyError("Nhập nội dung bài viết.");
      rhfScrollToFirstError();
      return;
    }
    setBodyError(undefined);

    const trimmedCtaLabel = DEFAULT_BLOG_CTA_LABEL;
    const normalizedCtaHref = normalizeBlogCtaHref(DEFAULT_BLOG_LINK_HREF);

    setPending(true);
    try {
      const payload = {
        title: metaValues.title.trim(),
        excerpt: metaValues.excerpt.trim(),
        bodyMd: cleaned,
        status: metaValues.status,
        tags: [metaValues.category],
        ...(coverChanged ? { coverImageSrc } : {}),
        ctaLabel: trimmedCtaLabel,
        ctaHref: normalizedCtaHref,
      };
      if (initial?.id) {
        // A cover-only edit must never rewrite HTML, tags, CTA or publication state.
        await adminApi.patch(`blog-posts/${initial.id}`, {
          json: coverOnly ? { coverImageSrc } : payload,
        });
      } else {
        await adminApi.post("blog-posts", { json: payload });
      }
      toast.success("Đã lưu");
      setSavedCover(coverImageSrc);
      if (!coverOnly) setBaseline(
        createBlogFormSnapshot({
          title: metaValues.title.trim(),
          excerpt: metaValues.excerpt.trim(),
          status: metaValues.status,
          category: metaValues.category,
          bodyHtml: cleaned,
          ctaLabel: trimmedCtaLabel,
          ctaHref: normalizedCtaHref ?? "",
        }),
      );
      await syncAdmin("blog-posts");
      router.push("/admin/blog-posts");
    } catch {
      toast.error("Lưu thất bại");
    } finally {
      setPending(false);
    }
  }

  function saveFromButton() {
    void metaForm.handleSubmit(
      (values) => save(values),
      rhfAdminSubmitOptions.onInvalid,
    )();
  }

  return (
    <UnsavedChangesGuard isDirty={isDirty} exitHref="/admin/blog-posts">
      {(requestLeave) => (
    <EntityContainer
      variant="plain"
      header={
        <EntityHeader
          title={initial?.id ? "Sửa bài viết" : "Viết bài mới"}
        />
      }
    >
      <div className="w-full space-y-6">
        <section className="grid gap-4 rounded-lg border border-[#e8edf3] bg-[#fcfcfd] p-4 md:grid-cols-2 md:p-5">
          <AdminLabeledField
            className="md:col-span-2"
            label="Tiêu đề trên danh sách tin (khác với chữ trong bài)"
            required
            error={metaErrors.title?.message}
          >
            <Input
              className={adminInputClass(Boolean(metaErrors.title))}
              {...metaForm.register("title")}
            />
          </AdminLabeledField>
          <AdminLabeledField
            className="md:col-span-2"
            label="Mô tả ngắn"
            required
            error={metaErrors.excerpt?.message}
          >
            <Textarea
              className={cn(
                adminInputClass(Boolean(metaErrors.excerpt)),
                "min-h-[4.5rem] resize-y",
              )}
              rows={2}
              {...metaForm.register("excerpt")}
            />
          </AdminLabeledField>
          <div>
            <Label htmlFor="blog-post-category">Loại bài</Label>
            <Select
              value={meta.category}
              onValueChange={(category) =>
                metaForm.setValue("category", category as BlogCategory, {
                  shouldDirty: true,
                })
              }
            >
              <SelectTrigger id="blog-post-category" className="mt-1 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BLOG_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="blog-post-status">Trạng thái</Label>
            <Select
              value={meta.status}
              onValueChange={(status) =>
                metaForm.setValue("status", status as "draft" | "published", {
                  shouldDirty: true,
                })
              }
            >
              <SelectTrigger id="blog-post-status" className="mt-1 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Nháp</SelectItem>
                <SelectItem value="published">Xuất bản</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </section>

        <BlogCoverField
          cover={cover}
          onChange={(next) => { setCover(next); setCoverError(undefined); }}
          error={coverError}
          uploading={uploading}
          onUploading={setUploading}
          disabled={pending}
        />

        <section data-field-error={bodyError ? "true" : undefined}>
          <Label className="text-base font-semibold">
            Nội dung bài viết
            <span className="text-destructive" aria-hidden>
              {" "}
              *
            </span>
          </Label>
          <p className="mb-2 text-xs text-muted-foreground">
            Một khung soạn thảo duy nhất. Tiêu đề trong bài: tăng cỡ chữ + in đậm.
          </p>
          {bodyError ? (
            <p className="mb-2 text-sm text-destructive">{bodyError}</p>
          ) : null}
          <div
            className={cn(
              bodyError &&
                "rounded-lg ring-1 ring-destructive/40 ring-offset-1",
            )}
          >
            <WordBlogEditor
              initialHtml={initialCta.body}
              onChange={(html) => {
                onEditorChange(html);
                setBodyError(undefined);
              }}
              uploadEntityId={entityId}
            />
          </div>
        </section>

        <BlogPostCtaFields />
        <BlogPreviewModal open={previewOpen} onOpenChange={setPreviewOpen}
          title={meta.title} excerpt={meta.excerpt} category={meta.category}
          bodyHtml={bodyHtml} cover={cover} returnFocusRef={previewButtonRef} />

        <div className="flex flex-wrap gap-2 border-t border-[#e8edf3] pt-4">
          <Button ref={previewButtonRef} type="button" variant="outline" onClick={() => setPreviewOpen(true)} disabled={pending || uploading}>
            Xem trước bài viết
          </Button>
          <Button type="button" onClick={saveFromButton} disabled={pending || uploading}>
            {pending ? "Đang lưu…" : "Lưu bài viết"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => requestLeave()}
          >
            Huỷ
          </Button>
        </div>
      </div>
    </EntityContainer>
      )}
    </UnsavedChangesGuard>
  );
}