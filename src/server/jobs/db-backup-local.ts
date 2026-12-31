import { spawn } from "child_process";
import fs from "fs/promises";
import path from "path";
import { gzip } from "zlib";
import { promisify } from "util";
import { eq } from "drizzle-orm";
import { db } from "@/server/db/client";
import { cronState } from "@/server/db/schema";
import { enqueueDbCloudBackup } from "@/server/queue/producers";
import { getLocalDbBackupDir } from "@/server/media/local-paths";

const gzipAsync = promisify(gzip);

const SLOT_KEY = "db_backup_next_slot";

async function readNextSlot(maxSlots: number): Promise<number> {
  const row = await db.query.cronState.findFirst({
    where: eq(cronState.key, SLOT_KEY),
  });
  const slot = row?.intValue ?? 1;
  return slot >= 1 && slot <= maxSlots ? slot : 1;
}

async function writeNextSlot(next: number): Promise<void> {
  await db
    .insert(cronState)
    .values({ key: SLOT_KEY, intValue: next, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: cronState.key,
      set: { intValue: next, updatedAt: new Date() },
    });
}

function pgDumpBuffer(databaseUrl: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const child = spawn("pg_dump", [databaseUrl], {
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
      shell: process.platform === "win32",
    });
    const chunks: Buffer[] = [];
    const errs: Buffer[] = [];
    child.stdout.on("data", (c: Buffer) => chunks.push(c));
    child.stderr.on("data", (c: Buffer) => errs.push(c));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) {
        reject(
          new Error(
            `pg_dump exit ${code}: ${Buffer.concat(errs).toString("utf8")}`,
          ),
        );
        return;
      }
      resolve(Buffer.concat(chunks));
    });
  });
}

export async function runDbBackupLocal(): Promise<{
  skipped?: boolean;
  slot?: number;
  fileName?: string;
  localPath?: string;
}> {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    console.warn("[db-backup] Skip: DATABASE_URL missing");
    return { skipped: true };
  }

  const maxSlots = Number(process.env.DB_BACKUP_SLOT_COUNT ?? "5");
  const slot = await readNextSlot(maxSlots);
  const fileName = `slot-${slot}.sql.gz`;
  const backupDir = getLocalDbBackupDir();
  await fs.mkdir(backupDir, { recursive: true });
  const localPath = path.join(backupDir, fileName);

  const sql = await pgDumpBuffer(databaseUrl);
  const body = await gzipAsync(sql);
  await fs.writeFile(localPath, body);

  const nextSlot = slot >= maxSlots ? 1 : slot + 1;
  await writeNextSlot(nextSlot);

  console.log(
    `[db-backup] Wrote ${localPath} (${body.length} bytes, next slot ${nextSlot})`,
  );

  await enqueueDbCloudBackup(fileName, slot);

  return { slot, fileName, localPath };
}