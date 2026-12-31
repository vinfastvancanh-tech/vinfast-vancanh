"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";

type ColumnDef = { skeletonClassName: string };

export function AdminTableSkeleton({
  rows = 10,
  columns,
}: {
  rows?: number;
  columns: ColumnDef[];
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <TableRow key={rowIndex}>
          {columns.map((col, colIndex) => (
            <TableCell key={colIndex}>
              <Skeleton className={col.skeletonClassName} />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}