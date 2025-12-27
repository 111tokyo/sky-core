import { Table, getTableName, is } from 'drizzle-orm';
import { Cache } from 'drizzle-orm/cache/core';
import type { CacheConfig } from 'drizzle-orm/cache/core/types';
import Keyv from 'keyv';
import { CACHE_TIMEOUT_MS } from '../common/constants';

export class GlobalCache extends Cache {
  private globalTtl: number = CACHE_TIMEOUT_MS;
  private usedTablesPerKey: Record<string, string[]> = {};

  constructor(private kv: Keyv = new Keyv()) {
    super();
  }

  override strategy(): 'explicit' | 'all' {
    return 'all';
  }

  override async get(key: string): Promise<any[] | undefined> {
    return (await this.kv.get(key)) ?? undefined;
  }

  override async put(
    key: string,
    response: any,
    tables: string[],
    _isTag: boolean,
    config?: CacheConfig
  ): Promise<void> {
    await this.kv.set(key, response, config?.px ?? (config?.ex ? config.ex * 1000 : this.globalTtl));

    for (const table of tables) {
      if (!this.usedTablesPerKey[table]) this.usedTablesPerKey[table] = [];
      this.usedTablesPerKey[table].push(key);
    }
  }

  override async onMutate(params: {
    tags: string | string[];
    tables: string | string[] | Table<any> | Table<any>[];
  }): Promise<void> {
    const tagsArray = Array.isArray(params.tags) ? params.tags : params.tags ? [params.tags] : [];
    const tablesArray = Array.isArray(params.tables) ? params.tables : params.tables ? [params.tables] : [];
    const keysToDelete = new Set<string>();

    for (const table of tablesArray) {
      const tableName = is(table, Table) ? getTableName(table) : (table as string);
      for (const key of this.usedTablesPerKey[tableName] ?? []) keysToDelete.add(key);
    }

    if (keysToDelete.size > 0 || tagsArray.length > 0) {
      
      for (const tag of tagsArray) await this.kv.delete(tag);
      for (const key of keysToDelete) {
        
        await this.kv.delete(key);
        for (const table of tablesArray) {
          const tableName = is(table, Table) ? getTableName(table) : (table as string);
          this.usedTablesPerKey[tableName] = [];
        }
      }
    }
  }
}

export default GlobalCache as typeof GlobalCache;
