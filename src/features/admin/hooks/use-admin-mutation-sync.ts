"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import {
  invalidateAdminLists,
  type AdminListResource,
} from "@/features/admin/lib/admin-query";

/**
 * Sau mutate admin: invalidate list React Query (nếu có) + refresh RSC (tab/form server).
 */
export function useAdminMutationSync() {
  const qc = useQueryClient();
  const router = useRouter();

  return useCallback(
    async (...lists: AdminListResource[]) => {
      if (lists.length > 0) {
        await invalidateAdminLists(qc, lists);
      }
      router.refresh();
    },
    [qc, router],
  );
}