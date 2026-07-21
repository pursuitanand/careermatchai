import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// apps/api/src/lib -> repo root /data
export const DATA_DIR = path.resolve(__dirname, "../../../../data");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

const writeLocks = new Map<string, Promise<unknown>>();

function filePath(collection: string): string {
  return path.join(DATA_DIR, `${collection}.json`);
}

async function ensureFile(collection: string): Promise<void> {
  const file = filePath(collection);
  try {
    await fs.access(file);
  } catch {
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, "[]", "utf-8");
  }
}

export async function readCollection<T>(collection: string): Promise<T[]> {
  await ensureFile(collection);
  const raw = await fs.readFile(filePath(collection), "utf-8");
  return raw.trim() ? (JSON.parse(raw) as T[]) : [];
}

/**
 * Serializes writes per-collection so concurrent requests don't clobber
 * each other's read-modify-write cycle (there's no real DB transaction here).
 */
export async function writeCollection<T>(collection: string, data: T[]): Promise<void> {
  const previous = writeLocks.get(collection) ?? Promise.resolve();
  const next = previous
    .catch(() => undefined)
    .then(async () => {
      await ensureFile(collection);
      await fs.writeFile(filePath(collection), JSON.stringify(data, null, 2), "utf-8");
    });
  writeLocks.set(collection, next);
  return next;
}

export async function ensureUploadsDir(): Promise<void> {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}
