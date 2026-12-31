import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

const CACHE_DIR = path.join(process.cwd(), ".cache");
const CACHE_FILE = path.join(CACHE_DIR, "veritascut-cache.json");
const MAX_CACHE_ENTRIES = 250;

interface CacheEntry<T> {
  readonly savedAt: string;
  readonly value: T;
}

type CacheStore = Record<string, CacheEntry<unknown>>;

// In-memory mirror prevents concurrent Promise.all setCached() calls from
// overwriting each other's newly written keys before disk rename completes.
let memoryStore: CacheStore | null = null;
let writeSeq = 0;

function readStore(): CacheStore {
  if (memoryStore) return memoryStore;
  try {
    if (!existsSync(CACHE_FILE)) {
      memoryStore = {};
      return memoryStore;
    }
    const raw = readFileSync(CACHE_FILE, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    memoryStore = parsed && typeof parsed === "object" ? (parsed as CacheStore) : {};
    return memoryStore;
  } catch {
    memoryStore = {};
    return memoryStore;
  }
}

function writeStoreAtomic(store: CacheStore): void {
  try {
    mkdirSync(CACHE_DIR, { recursive: true });
    const keys = Object.keys(store);
    const trimmedStore: CacheStore =
      keys.length > MAX_CACHE_ENTRIES
        ? Object.fromEntries(keys.slice(-MAX_CACHE_ENTRIES).map((k) => [k, store[k]]))
        : store;
    memoryStore = trimmedStore;
    writeSeq += 1;
    const tmpFile = `${CACHE_FILE}.${process.pid}.${Date.now()}.${writeSeq}.tmp`;
    writeFileSync(tmpFile, JSON.stringify(trimmedStore), "utf8");
    renameSync(tmpFile, CACHE_FILE);
  } catch {
    // Non-fatal in read-only/serverless environments; memoryStore remains consistent
  }
}

export function cacheKey(namespace: string, payload: unknown): string {
  const hash = createHash("sha256")
    .update(`${namespace}:${JSON.stringify(payload)}`)
    .digest("hex")
    .slice(0, 20);
  return `${namespace}:${hash}`;
}

export function getCached<T>(key: string, maxAgeMs?: number): T | null {
  const store = readStore();
  const entry = store[key];
  if (!entry) return null;
  if (maxAgeMs !== undefined) {
    const age = Date.now() - Date.parse(entry.savedAt);
    if (Number.isNaN(age) || age > maxAgeMs) return null;
  }
  return entry.value as T;
}

export function setCached<T>(key: string, value: T): void {
  const store = readStore();
  const nextStore: CacheStore = {
    ...store,
    [key]: { savedAt: new Date().toISOString(), value },
  };
  writeStoreAtomic(nextStore);
}

export function getCacheStats(): { readonly entries: number; readonly file: string } {
  const store = readStore();
  return { entries: Object.keys(store).length, file: ".cache/veritascut-cache.json" };
}
