import type { TableName, Tables } from "../types";

export interface Store {
  list<T extends TableName>(table: T): Promise<Tables[T][]>;
  get<T extends TableName>(table: T, id: string): Promise<Tables[T] | null>;
  put<T extends TableName>(table: T, row: Tables[T]): Promise<void>;
  remove(table: TableName, id: string): Promise<void>;
  /** Saves a validated image and returns the URL to store. */
  putImage(name: string, type: string, bytes: Uint8Array): Promise<string>;
}
