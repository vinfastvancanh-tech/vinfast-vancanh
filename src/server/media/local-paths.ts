import path from "path";

/** Thư mục media gốc trên VPS (không commit — gitignore `uploads/`). */
export function getLocalMediaRoot(): string {
  const rel = process.env.MEDIA_LOCAL_ROOT?.trim() || "uploads";
  return path.isAbsolute(rel) ? rel : path.join(process.cwd(), rel);
}

export function getLocalDbBackupDir(): string {
  const rel = process.env.DB_BACKUP_LOCAL_DIR?.trim() || "backups/db";
  return path.isAbsolute(rel) ? rel : path.join(process.cwd(), rel);
}

/** storageKey an toàn (không thoát khỏi media root). */
export function resolveLocalMediaFile(storageKey: string): string | null {
  const normalized = storageKey.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!normalized || normalized.includes("..")) return null;
  const abs = path.join(getLocalMediaRoot(), normalized);
  const root = path.resolve(getLocalMediaRoot());
  const resolved = path.resolve(abs);
  if (resolved.startsWith(root + path.sep) || resolved === root) {
    return resolved;
  }

  const legacyRoot = path.join(process.cwd(), "public", "uploads");
  const legacyAbs = path.join(legacyRoot, normalized);
  const legacyResolved = path.resolve(legacyAbs);
  if (
    legacyResolved.startsWith(path.resolve(legacyRoot) + path.sep) ||
    legacyResolved === path.resolve(legacyRoot)
  ) {
    return legacyResolved;
  }
  return null;
}