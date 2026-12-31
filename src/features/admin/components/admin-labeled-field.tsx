"use client";

import type { ReactNode } from "react";
import { cn } from "cn";
import { Label } from "@/components/ui/label";
import { adminInputClass } from "@/features/admin/components/vehicle-admin-form-ui";

/** Nhãn + lỗi inline dùng chung blog, promo, settings (không phụ thuộc shell xe). */
export function AdminLabeledField({
  label,
  required,
  error,
  hint,
  children,
  className,
  labelClassName,
  controlId,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
  labelClassName?: string;
  controlId?: string;
}) {
  return (
    <div
      className={cn("space-y-1", className)}
      data-field-error={error ? "true" : undefined}
    >
      <Label
        htmlFor={controlId}
        className={cn("text-sm font-medium text-[#1a2332]", labelClassName)}
      >
        {label}
        {required ? (
          <span className="text-destructive" aria-hidden>
            {" "}
            *
          </span>
        ) : null}
      </Label>
      {children}
      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

export { adminInputClass };