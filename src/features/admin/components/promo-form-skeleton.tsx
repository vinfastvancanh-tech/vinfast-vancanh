"use client";

import { EntityContainer } from "@/features/admin/components/entity-components";
import { Skeleton } from "@/components/ui/skeleton";

const adminSectionClass =
  "rounded-lg border border-[#e8edf3] bg-[#fcfcfd] p-4 md:p-5";

export function PromoFormSkeleton() {
  return (
    <EntityContainer
      variant="plain"
      header={
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2">
            <Skeleton className="h-7 w-36" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Skeleton className="h-10 w-44 rounded-lg" />
            <Skeleton className="h-9 w-28" />
            <Skeleton className="h-9 w-32" />
          </div>
        </div>
      }
    >
      <div className="w-full space-y-6">
        <section className={adminSectionClass}>
          <Skeleton className="mb-4 h-4 w-28" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-4 w-14" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        </section>
        <section className={adminSectionClass}>
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-2 h-3 w-64 max-w-full" />
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[2/1] w-full rounded-lg" />
            ))}
          </div>
        </section>
      </div>
    </EntityContainer>
  );
}