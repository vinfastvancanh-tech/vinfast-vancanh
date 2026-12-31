"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { adminApi } from "@/features/admin/lib/admin-api";

export type AdminCursorListResponse<T> = {
  items: T[];
  total: number;
  limit: number;
  nextCursor: string | null;
  hasNextPage: boolean;
};

type Options = {
  queryKey: readonly unknown[];
  /** path không có query, vd. "blog-posts" */
  resourcePath: string;
  extraSearchParams?: Record<string, string | undefined>;
  initialPageSize?: number;
};

export function useAdminCursorList<T>({
  queryKey,
  resourcePath,
  extraSearchParams,
  initialPageSize = 20,
}: Options) {
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [cursorStack, setCursorStack] = useState<string[]>([]);

  const activeCursor = cursorStack[cursorStack.length - 1];
  const filterKey = JSON.stringify(extraSearchParams ?? {});

  useEffect(() => {
    setCursorStack([]);
  }, [filterKey]);

  const search = useMemo(() => {
    const params = new URLSearchParams();
    params.set("limit", String(pageSize));
    if (activeCursor) params.set("cursor", activeCursor);
    if (extraSearchParams) {
      for (const [k, v] of Object.entries(extraSearchParams)) {
        if (v) params.set(k, v);
      }
    }
    return params.toString();
  }, [pageSize, activeCursor, extraSearchParams]);

  const query = useQuery({
    queryKey: [...queryKey, pageSize, cursorStack, extraSearchParams],
    queryFn: () =>
      adminApi
        .get(`${resourcePath}?${search}`)
        .json<AdminCursorListResponse<T>>(),
    staleTime: 0,
    refetchOnMount: true,
  });

  const goNext = useCallback(() => {
    const next = query.data?.nextCursor;
    if (next) setCursorStack((s) => [...s, next]);
  }, [query.data?.nextCursor]);

  const goPrevious = useCallback(() => {
    setCursorStack((s) => (s.length > 0 ? s.slice(0, -1) : s));
  }, []);

  const changePageSize = useCallback((size: number) => {
    setPageSize(size);
    setCursorStack([]);
  }, []);

  const total = query.data?.total ?? 0;
  const itemCount = query.data?.items.length ?? 0;
  const pageIndex = cursorStack.length;
  const rangeFrom = total === 0 ? 0 : pageIndex * pageSize + 1;
  const rangeTo = total === 0 ? 0 : rangeFrom + itemCount - 1;

  return {
    ...query,
    pageSize,
    changePageSize,
    goNext,
    goPrevious,
    hasPreviousPage: cursorStack.length > 0,
    hasNextPage: query.data?.hasNextPage ?? false,
    total,
    rangeFrom,
    rangeTo,
    resetCursors: () => setCursorStack([]),
  };
}