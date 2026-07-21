import { readCollection, writeCollection } from "../lib/jsonStore.js";
import type { Repository, WithId } from "./types.js";

/**
 * Generic JSON-file-backed repository. Mirrors the CRUD surface a Prisma
 * repository would expose, so swapping in a real Postgres-backed
 * implementation later doesn't require touching services or routes.
 */
export class JsonFileRepository<T extends WithId> implements Repository<T> {
  constructor(private readonly collection: string) {}

  async list(filter?: Partial<T>): Promise<T[]> {
    const items = await readCollection<T>(this.collection);
    if (!filter) return items;
    return items.filter((item) =>
      Object.entries(filter).every(([key, value]) => (item as Record<string, unknown>)[key] === value)
    );
  }

  async findById(id: string): Promise<T | null> {
    const items = await readCollection<T>(this.collection);
    return items.find((item) => item.id === id) ?? null;
  }

  async create(entity: T): Promise<T> {
    const items = await readCollection<T>(this.collection);
    items.push(entity);
    await writeCollection(this.collection, items);
    return entity;
  }

  async update(id: string, patch: Partial<T>): Promise<T | null> {
    const items = await readCollection<T>(this.collection);
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return null;
    items[index] = { ...items[index], ...patch };
    await writeCollection(this.collection, items);
    return items[index];
  }

  async delete(id: string): Promise<boolean> {
    const items = await readCollection<T>(this.collection);
    const next = items.filter((item) => item.id !== id);
    if (next.length === items.length) return false;
    await writeCollection(this.collection, next);
    return true;
  }
}
