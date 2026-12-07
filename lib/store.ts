import { promises as fs } from "fs";
import path from "path";
import { seedStore } from "./seed";
import { sweepExpiredEscrow } from "./escrow";
import type { StoreData } from "./types";

/**
 * Demo store: a JSON file under data/. The seed is recreated automatically
 * if the file is missing. This is demo persistence for the hackathon —
 * production would use a real database.
 *
 * Serverless note (Netlify/Vercel): the deployed function filesystem is
 * read-only, and data/store.json is NOT committed to the repo, so the
 * first load on a fresh deploy cannot create the file — a throwing
 * saveStore() turned every API route into a 500 and left the marketplace
 * stuck on "Loading marketplace…". Persistence is therefore best-effort:
 * an in-memory copy is the source of truth within a warm instance, and
 * file writes are attempted but never allowed to fail a request.
 */
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

let memoryStore: StoreData | null = null;

async function readFile(): Promise<StoreData | null> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw) as StoreData;
  } catch {
    return null;
  }
}

async function writeFileBestEffort(data: StoreData): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch {
    // Read-only serverless filesystem (e.g. Netlify functions): keep the
    // in-memory copy and carry on. Never fail the request over persistence.
  }
}

export async function loadStore(): Promise<StoreData> {
  if (memoryStore) return memoryStore;
  const existing = await readFile();
  if (existing) {
    // Auto-release expired escrow on every load (sweep).
    const swept = sweepExpiredEscrow(existing.orders, new Date());
    const changed = swept.some((o, i) => o.status !== existing.orders[i].status);
    const next = changed ? { ...existing, orders: swept } : existing;
    if (changed) await writeFileBestEffort(next);
    memoryStore = next;
    return next;
  }
  const seed = seedStore();
  memoryStore = seed;
  await writeFileBestEffort(seed);
  return seed;
}

export async function saveStore(data: StoreData): Promise<void> {
  memoryStore = data;
  await writeFileBestEffort(data);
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
