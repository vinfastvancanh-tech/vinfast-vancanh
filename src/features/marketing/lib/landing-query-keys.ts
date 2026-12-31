import type { VehicleListParams } from "@/features/marketing/lib/landing-api-types";

const normalizeVehicleParams = (params?: VehicleListParams) =>
  params?.category || params?.search || params?.budget != null
    ? {
        category: params.category ?? "",
        search: params.search ?? "",
        budget: params.budget ?? null,
      }
    : {};

export const landingQueryKeys = {
  all: ["landing"] as const,
  vehicles: (params?: VehicleListParams) =>
    [...landingQueryKeys.all, "vehicles", normalizeVehicleParams(params)] as const,
  vehicleBySlug: (slug: string) =>
    [...landingQueryKeys.all, "vehicle", slug] as const,
  blog: (limit: number, offset: number) =>
    [...landingQueryKeys.all, "blog", { limit, offset }] as const,
  blogPost: (slug: string) =>
    [...landingQueryKeys.all, "blog-post", slug] as const,
  promo: () => [...landingQueryKeys.all, "promo"] as const,
  siteSettings: () => [...landingQueryKeys.all, "site-settings"] as const,
};