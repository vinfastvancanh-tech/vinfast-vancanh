import { useEffect, useState } from "react";

/** Tránh mismatch SSR/client cho Radix, đồng hồ, v.v. */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}