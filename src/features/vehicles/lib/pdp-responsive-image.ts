/** Một URL dùng cho cả breakpoint khi admin chỉ upload một ảnh. */
export function pdpImageMobileSrc(mobile: string, desktop: string): string {
  return mobile.trim() || desktop.trim();
}

export function pdpImageDesktopSrc(desktop: string, mobile: string): string {
  return desktop.trim() || mobile.trim();
}