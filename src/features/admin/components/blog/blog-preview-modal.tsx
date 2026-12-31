"use client";

import { useMemo, useState, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  ADMIN_PREVIEW_DEVICE_CONFIG,
  AdminPreviewDeviceSwitcher,
  adminPreviewDialogContentClass,
  type AdminPreviewDevice,
} from "@/features/admin/components/admin-preview-frame";
import { blogPreviewBody, blogPreviewImageSrc } from "@/features/blog/lib/blog-preview";
import { SITE_DEALER_NAME } from "@/features/marketing/lib/seo-site";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  excerpt: string;
  category: string;
  bodyHtml: string;
  cover: { src: string | null; alt: string };
  returnFocusRef?: RefObject<HTMLButtonElement | null>;
};

export function BlogPreviewModal({ open, onOpenChange, title, excerpt, category, bodyHtml, cover, returnFocusRef }: Props) {
  const [device, setDevice] = useState<AdminPreviewDevice>("desktop");
  const cfg = ADMIN_PREVIEW_DEVICE_CONFIG[device];
  const html = useMemo(() => open ? blogPreviewBody(bodyHtml) : "", [bodyHtml, open]);
  const hasBody = Boolean(html.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim()) || /<img\b/i.test(html);
  const imageSrc = blogPreviewImageSrc(cover.src);
  const coverAlt = cover.alt.trim();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={adminPreviewDialogContentClass}
        onCloseAutoFocus={event => {
          if (returnFocusRef?.current) {
            event.preventDefault();
            returnFocusRef.current.focus();
          }
        }}>
        <DialogHeader className="flex shrink-0 flex-row flex-wrap items-center justify-between gap-2 border-b border-[#e8edf3] py-3 pl-5 pr-[3.25rem] text-left">
          <div className="min-w-0">
            <DialogTitle className="text-base">Xem trước bài viết</DialogTitle>
            <DialogDescription className="mt-1 text-xs">
              Bản xem nội dung hiện tại, chưa lưu hay xuất bản. Không mở liên kết hoặc tải ảnh ngoài tên miền cửa hàng.
            </DialogDescription>
          </div>
          <div className="shrink-0">
            <AdminPreviewDeviceSwitcher value={device} onChange={setDevice} />
          </div>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto bg-[#eef2f7] p-2 sm:p-5">
          <div className="mx-auto w-full rounded-xl border border-[#e8edf3] bg-white shadow-sm"
            style={{ maxWidth: cfg.maxWidth }} data-testid="blog-preview-viewport">
            <article className="mx-auto max-w-3xl break-words py-10"
              style={{ paddingInline: device === "mobile" ? "1rem" : "1.5rem" }}>
              <span className="text-sm font-semibold text-primary">← Tin tức</span>
              <p className="mt-6 text-xs font-bold text-[#426895] uppercase">{category}</p>
              <h2 className="mt-2 text-4xl font-bold leading-tight">{title.trim() || "(Chưa có tiêu đề)"}</h2>
              <p className="mt-4 text-lg text-muted-foreground">{excerpt.trim() || "(Chưa có mô tả)"}</p>
              <p className="mt-2 text-sm text-muted-foreground">Đơn vị đăng tải: {SITE_DEALER_NAME}</p>
              <p className="mt-2 text-xs text-muted-foreground">Ngày đăng, lượt xem và mẫu xe liên quan hiển thị khi bài được xuất bản.</p>
              {imageSrc && coverAlt ? (
                // Preview uses the same raw image as the editor, without an optimizer request.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageSrc} alt={coverAlt} width={1200} height={630}
                  className="mt-6 h-auto w-full rounded-lg" />
              ) : cover.src ? (
                <p className="mt-6 rounded bg-amber-50 p-3 text-sm text-amber-900">
                  {coverAlt ? "Ảnh bìa không thuộc kho ảnh cửa hàng hoặc đường dẫn chưa hợp lệ." :
                    "Ảnh bìa chưa có mô tả ALT. Trên trang công khai ảnh chỉ hiện khi có mô tả."}
                </p>
              ) : null}
              <div className="mt-10 overflow-x-auto">
                {hasBody ? (
                  <div className="article-body article-html" dangerouslySetInnerHTML={{ __html: html }} />
                ) : <p className="text-sm text-muted-foreground">(Chưa có nội dung bài viết)</p>}
              </div>
              <p className="mt-8 font-semibold text-primary underline underline-offset-2">
                Nhận tư vấn tại VinFast Vân Canh
              </p>
            </article>
          </div>
        </div>
        <div className="flex shrink-0 justify-end border-t border-[#e8edf3] px-5 py-2.5">
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Đóng
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
