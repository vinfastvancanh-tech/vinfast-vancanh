// Only called on a validated, consented submission. Browsers may block
// either storage operation. Keep retries rate-limited within this page.
let inMemoryId: string | undefined;

export function getContactDeviceId(): string {
  const key = "vf_device_id";
  try {
    const stored = localStorage.getItem(key);
    if (stored && stored.length >= 8 && stored.length <= 64) return stored;
    inMemoryId ??= crypto.randomUUID();
    localStorage.setItem(key, inMemoryId);
  } catch {
    inMemoryId ??= crypto.randomUUID();
  }
  return inMemoryId;
}
