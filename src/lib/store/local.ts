import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { TableName, Tables } from "../types";
import { seed } from "./seed";
import type { Store } from "./types";

/**
 * File-backed store for development and single-server hosting.
 * Use Supabase on serverless hosts: their disk is read-only or temporary.
 */
export const dataDir = () => path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.DATA_DIR || ".data");

const file = (table: TableName) => path.join(dataDir(), `${table}.json`);

async function read<T extends TableName>(table: T): Promise<Tables[T][]> {
  try {
    return JSON.parse(await readFile(file(table), "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return structuredClone(seed[table]);
    throw e;
  }
}

// Writes are queued so two requests cannot overwrite each other's changes.
let queue: Promise<unknown> = Promise.resolve();
function mutate<T extends TableName>(table: T, change: (rows: Tables[T][]) => Tables[T][]): Promise<void> {
  const run = queue.then(async () => {
    const rows = change(await read(table));
    await mkdir(dataDir(), { recursive: true, mode: 0o700 });
    const tmp = `${file(table)}.${process.pid}.tmp`;
    await writeFile(tmp, JSON.stringify(rows, null, 2), { mode: 0o600 });
    await rename(tmp, file(table));
  });
  queue = run.catch(() => {});
  return run;
}

export const localStore: Store = {
  list: read,
  async get(table, id) {
    return (await read(table)).find((r) => r.id === id) ?? null;
  },
  put(table, row) {
    return mutate(table, (rows) => {
      const i = rows.findIndex((r) => r.id === row.id);
      if (i < 0) return [...rows, row];
      rows[i] = row;
      return rows;
    });
  },
  remove(table, id) {
    return mutate(table, (rows) => rows.filter((r) => r.id !== id));
  },
  async putImage(name, _type, bytes) {
    const dir = path.join(dataDir(), "uploads");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), bytes);
    return `/media/${name}`;
  },
};
