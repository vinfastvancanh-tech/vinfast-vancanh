"use client";

import Image from "next/image";
import { useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminApi } from "@/features/admin/lib/admin-api";
import {
  ARTICLE_SHARE_FALLBACK, COVER_ALT_LIMIT, type readBlogCover,
} from "@/features/blog/lib/blog-cover";

// Keep all of the photo, including any text at the edges. Preview the
// actual file that will be shared, not a CSS crop of the original.
async function shareFile(file: File) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 10 * 1024 * 1024) {
    throw new Error("invalid file");
  }
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  try {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 1200, 630);
    const scale = Math.min(1200 / image.width, 630 / image.height, 1);
    const w = image.width * scale;
    const h = image.height * scale;
    ctx.drawImage(image, (1200 - w) / 2, (630 - h) / 2, w, h);
  } finally {
    image.close();
  }
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.93),
  );
  if (!blob) throw new Error("jpeg");
  return new File([blob], "cover.jpg", { type: "image/jpeg" });
}

type Cover = ReturnType<typeof readBlogCover>;

export function BlogCoverField({
  cover, onChange, uploading, onUploading, disabled, error,
}: {
  cover: Cover;
  onChange: (value: Cover) => void;
  uploading: boolean;
  onUploading: (value: boolean) => void;
  disabled: boolean;
  error?: string;
}) {
  const input = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    onUploading(true);
    try {
      const data = new FormData();
      data.set("mediaType", "blog_cover");
      data.set("file", await shareFile(file));
      const { url } = await adminApi.post("uploads/blog", { body: data }).json<{ url: string }>();
      onChange({ src: url, alt: "" });
    } catch {
      toast.error("Không tải được ảnh bìa. Kiểm tra định dạng, dung lượng và kết nối.");
    } finally {
      onUploading(false);
    }
  }

  return (
    <fieldset className="space-y-3" disabled={disabled || uploading}>
      <legend className="font-semibold">Ảnh bìa và ảnh chia sẻ</legend>
      <p className="text-sm text-muted-foreground">
        Chọn ảnh JPG, PNG hoặc WebP tối đa 10 MB. Nên dùng ảnh 1200 × 630 px.
        Ảnh khác tỷ lệ được thêm lề trắng để giữ trọn nội dung.
      </p>
      <Image
        width={1200} height={630} unoptimized
        src={cover.src || ARTICLE_SHARE_FALLBACK}
        alt={cover.src ? cover.alt : "Logo VinFast Vân Canh"}
        className="h-auto w-full max-w-sm rounded-lg border"
      />
      {!cover.src && (
        <p className="text-sm text-muted-foreground">
          Khi chưa có ảnh bìa, liên kết chia sẻ sẽ dùng logo VinFast Vân Canh.
        </p>
      )}
      <input
        ref={input} type="file" hidden accept="image/jpeg,image/png,image/webp"
        aria-label="Chọn tệp ảnh bìa"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void upload(file);
        }}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => input.current?.click()}>
          {uploading ? "Đang tải ảnh…" : cover.src ? "Đổi ảnh bìa" : "Tải ảnh bìa"}
        </Button>
        {cover.src && (
          <Button type="button" variant="outline" onClick={() => onChange({ src: null, alt: "" })}>
            Gỡ ảnh bìa
          </Button>
        )}
      </div>
      {cover.src && (
        <div className="space-y-2" data-field-error={error ? "true" : undefined}>
          <Label htmlFor="blog-cover-alt">Mô tả ảnh bìa (ALT)</Label>
          <Input
            id="blog-cover-alt" value={cover.alt} maxLength={COVER_ALT_LIMIT}
            placeholder="Mô tả ngắn gọn những gì có trong ảnh"
            aria-required="true" aria-invalid={Boolean(error)}
            onChange={(event) => onChange({ ...cover, alt: event.target.value })}
          />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        </div>
      )}
    </fieldset>
  );
}
