"use client";

import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { adminApi } from "@/features/admin/lib/admin-api";
import {
  scopeForMediaKind,
  type MediaUploadKind,
} from "@/features/vehicles/lib/media-upload-kind";

function uploadPathForKind(kind: MediaUploadKind): string {
  const route = scopeForMediaKind(kind);
  if (route === "vehicle") return "uploads/vehicles";
  if (route === "landing") return "uploads/landing";
  return "uploads/blog";
}

export function ScopeImageUpload({
  mediaType,
  value,
  onChange,
  label = "Ảnh",
  previewSize = "default",
  required,
  error,
}: {
  mediaType: MediaUploadKind;
  value: string | null;
  onChange: (url: string) => void;
  label?: string;
  required?: boolean;
  error?: string;
  /** default thumbnail; large PDP; banner = full width 16:9 */
  previewSize?: "default" | "large" | "banner";
}) {
  const uploadPath = uploadPathForKind(mediaType);

  const isBanner = previewSize === "banner";
  const previewBoxClass = isBanner
    ? "aspect-video w-full max-w-md"
    : previewSize === "large"
      ? "h-[5.75rem] w-[8.25rem]"
      : "h-[4.5rem] w-[6.25rem]";
  const previewImageClass = isBanner
    ? "object-cover object-center"
    : "object-contain p-0.5";
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  async function onFile(file: File) {
    setUploading(true);
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("mediaType", mediaType);
      const res = await adminApi
        .post(uploadPath, { body: form })
        .json<{ url: string }>();
      onChange(res.url);
      toast.success("Đã tải ảnh lên");
    } catch {
      toast.error("Upload thất bại");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      className="flex min-h-full flex-col justify-between gap-2"
      data-field-error={error ? "true" : undefined}
    >
      <p className="text-sm font-medium text-[#1a2332]">
        {label}
        {required ? (
          <span className="text-destructive" aria-hidden>
            {" "}
            *
          </span>
        ) : null}
      </p>
      <div
        className={cn(
          "gap-2",
          isBanner ? "flex flex-col items-stretch" : "flex flex-wrap items-center",
        )}
      >
        {value ? (
          <button
            type="button"
            className={cn(
              "relative overflow-hidden rounded-lg border border-[#e8edf3] bg-[#101e37] transition hover:ring-2 hover:ring-primary/30",
              previewBoxClass,
              !isBanner && "shrink-0 rounded-md bg-muted",
            )}
            onClick={() => setPreviewOpen(true)}
            aria-label="Phóng to ảnh"
          >
            <Image
              src={value}
              alt=""
              fill
              className={previewImageClass}
              unoptimized
            />
          </button>
        ) : (
          <button
            type="button"
            className={cn(
              "flex items-center justify-center rounded-lg border border-dashed border-[#e8edf3] bg-muted/50 text-muted-foreground transition hover:bg-muted hover:text-foreground",
              previewBoxClass,
              !isBanner && "shrink-0 rounded-md",
            )}
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            aria-label="Tải ảnh lên"
          >
            <ImageIcon
              className={cn("stroke-[1.25]", isBanner ? "size-12" : "size-8")}
            />
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void onFile(f);
            e.target.value = "";
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading}
          className={cn(isBanner && "w-fit")}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? "Đang tải..." : value ? "Đổi ảnh" : "Tải ảnh lên"}
        </Button>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {value ? (
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="max-w-3xl p-0 gap-0 overflow-hidden">
            <DialogHeader className="border-b border-[#e8edf3] px-5 py-3">
              <DialogTitle className="truncate text-base">{label}</DialogTitle>
            </DialogHeader>
            <div className="relative min-h-[12rem] w-full bg-muted p-4 sm:min-h-[16rem]">
              <div className="relative mx-auto h-[min(70vh,28rem)] w-full max-w-2xl">
                <Image
                  src={value}
                  alt=""
                  fill
                  className="object-contain"
                  unoptimized
                />
              </div>
            </div>
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}