import { spawn } from "child_process";

function rcloneBin(): string {
  return process.env.RCLONE_BIN?.trim() || "rclone";
}

function rcloneRemote(): string | null {
  const remote = process.env.RCLONE_REMOTE?.trim();
  return remote || null;
}

export function isRcloneBackupEnabled(): boolean {
  return Boolean(rcloneRemote());
}

type ExecResult = { stdout: string; stderr: string };

function execRclone(args: string[]): Promise<ExecResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(rcloneBin(), args, {
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
      shell: process.platform === "win32",
    });
    const out: Buffer[] = [];
    const err: Buffer[] = [];
    child.stdout.on("data", (c) => out.push(c));
    child.stderr.on("data", (c) => err.push(c));
    child.on("error", reject);
    child.on("close", (code) => {
      const stdout = Buffer.concat(out).toString("utf8");
      const stderr = Buffer.concat(err).toString("utf8");
      if (code !== 0) {
        reject(new Error(`rclone exit ${code}: ${stderr || stdout}`));
        return;
      }
      resolve({ stdout, stderr });
    });
  });
}

/** Upload một file lên remote (Google Drive qua rclone). */
export async function rcloneCopyFileToRemote(
  localFilePath: string,
  remoteRelativePath: string,
): Promise<void> {
  const remote = rcloneRemote();
  if (!remote) {
    throw new Error("RCLONE_REMOTE is not configured");
  }
  const dest = `${remote.replace(/\/+$/, "")}/${remoteRelativePath.replace(/^\/+/, "")}`;
  const configFlag = process.env.RCLONE_CONFIG?.trim();
  const args = ["copyto", localFilePath, dest, "--retries", "3"];
  if (configFlag) args.push("--config", configFlag);
  await execRclone(args);
}

export async function rcloneCopyDirToRemote(
  localDir: string,
  remoteRelativeDir: string,
): Promise<void> {
  const remote = rcloneRemote();
  if (!remote) throw new Error("RCLONE_REMOTE is not configured");
  const dest = `${remote.replace(/\/+$/, "")}/${remoteRelativeDir.replace(/^\/+/, "")}`;
  const configFlag = process.env.RCLONE_CONFIG?.trim();
  const args = ["copy", localDir, dest, "--retries", "3"];
  if (configFlag) args.push("--config", configFlag);
  await execRclone(args);
}