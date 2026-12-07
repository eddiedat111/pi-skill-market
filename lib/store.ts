import { promises as fs } from "fs";
import path from "path";
import { seedStore } from "./seed";
import { sweepExpiredEscrow } from "./escrow";
import type { StoreData } from "./types";

/**
 * Demo store: a JSON file under data/. The seed is recreated automatically
 * if the file is missing. This is demo persistence for the hackathon —
 * production would use a real database.
 */
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

async function readFile(): Promise<StoreData | null> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw) as StoreData;
  } catch {
    return null;
  }
}

export async function loadStore(): Promise<StoreData> {
  const existing = await readFile();
  if (existing) {
    // Auto-release expired escrow on every load (sweep).
    const swept = sweepExpiredEscrow(existing.orders, new Date());
    const changed = swept.some((o, i) => o.status !== existing.orders[i].status);
    if (changed) {
      const next = { ...existing, orders: swept };
      await saveStore(next);
      return next;
    }
    return existing;
  }
  const seed = seedStore();
  await saveStore(seed);
  return seed;
}

export async function saveStore(data: StoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

/** Read-modify-write helper. */
export async function updateStore(fn: (data: StoreData) => StoreData | Promise<StoreData>): Promise<StoreData> {
  const current = await loadStore();
  const next = await fn(current);
  await saveStore(next);
  return next;
}

export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
