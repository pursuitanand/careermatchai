export interface WithId {
  id: string;
}

export interface Repository<T extends WithId> {
  list(filter?: Partial<T>): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  create(entity: T): Promise<T>;
  update(id: string, patch: Partial<T>): Promise<T | null>;
  delete(id: string): Promise<boolean>;
}
