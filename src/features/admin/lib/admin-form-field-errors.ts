export type AdminFieldErrors = Record<string, string>;

export function hasAdminFieldErrors(errors: AdminFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function clearAdminFieldError(
  errors: AdminFieldErrors,
  key: string,
): AdminFieldErrors {
  if (!errors[key]) return errors;
  const next = { ...errors };
  delete next[key];
  return next;
}

export function scrollToFirstAdminFieldError() {
  const el = document.querySelector('[data-field-error="true"]');
  el?.scrollIntoView({ behavior: "smooth", block: "center" });
}