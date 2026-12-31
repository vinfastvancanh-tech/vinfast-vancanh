import type { FieldErrors, FieldValues } from "react-hook-form";
import { toast } from "sonner";
import { scrollToFirstAdminFieldError } from "@/features/admin/lib/admin-form-field-errors";

function firstErrorMessage(errors: FieldErrors<FieldValues>): string | null {
  for (const value of Object.values(errors)) {
    if (!value || typeof value !== "object") continue;
    if ("message" in value && typeof value.message === "string") {
      return value.message;
    }
    const nested = firstErrorMessage(value as FieldErrors<FieldValues>);
    if (nested) return nested;
  }
  return null;
}

export const contactFormSubmitOptions = {
  onInvalid: (errors: FieldErrors<FieldValues>) => {
    const msg = firstErrorMessage(errors);
    if (msg) toast.error(msg);
    scrollToFirstAdminFieldError();
  },
};