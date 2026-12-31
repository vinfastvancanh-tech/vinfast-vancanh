import { QueryClient } from "@tanstack/react-query";
import { cache } from "react";

/** Client-side + isomorphic factory (one QueryClient per browser tab). */
export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getBrowserQueryClient() {
  if (typeof window === "undefined") {
    return makeQueryClient();
  }
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }
  return browserQueryClient;
}

/** One QueryClient per RSC request (prefetch + dehydrate). */
export const getServerQueryClient = cache(() => makeQueryClient());