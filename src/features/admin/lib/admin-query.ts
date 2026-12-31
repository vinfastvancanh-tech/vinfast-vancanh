import type { QueryClient } from "@tanstack/react-query";

/** Cursor-list pages (`useAdminCursorList`). */
export type AdminListResource = "vehicles" | "blog-posts" | "contacts";

const LIST_QUERY_PREFIX: Record<AdminListResource, readonly unknown[]> = {
  vehicles: ["admin", "vehicles"],
  "blog-posts": ["admin", "blog-posts"],
  contacts: ["admin", "contacts"],
};

export function adminListQueryPrefix(
  resource: AdminListResource,
): readonly unknown[] {
  return LIST_QUERY_PREFIX[resource];
}

export async function invalidateAdminLists(
  qc: QueryClient,
  resources: readonly AdminListResource[],
): Promise<void> {
  await Promise.all(
    resources.map((resource) =>
      qc.invalidateQueries({
        queryKey: adminListQueryPrefix(resource),
        refetchType: "all",
      }),
    ),
  );
}