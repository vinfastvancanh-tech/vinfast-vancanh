"use client";

import { useEffect, useState } from "react";

/** Giá trị cập nhật sau `delayMs` kể từ lần đổi cuối — dùng cho ô tìm tên, tránh gọi API/filter liên tục. */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(id);
  }, [value, delayMs]);

  return debounced;
}