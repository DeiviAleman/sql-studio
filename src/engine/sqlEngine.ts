import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import { DEFAULT_DATASET_ID, getDatasetById } from '../data/datasets';
import type { DatasetId, QueryResult } from '../types/curriculum';

let sqlJsPromise: Promise<SqlJsStatic> | null = null;
const snapshotCache = new Map<DatasetId, Uint8Array>();

function nowMs(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

export function getSqlJs(): Promise<SqlJsStatic> {
  if (!sqlJsPromise) {
    sqlJsPromise = (async () => {
      if (typeof window !== 'undefined') {
        const wasmModule = await import('sql.js/dist/sql-wasm.wasm?url');
        const wasmUrl = wasmModule.default;
        return initSqlJs({
          locateFile: () => wasmUrl,
        });
      }
      return initSqlJs();
    })();
  }
  return sqlJsPromise;
}

async function getDatasetSnapshot(datasetId: DatasetId): Promise<Uint8Array> {
  const cached = snapshotCache.get(datasetId);
  if (cached) return cached;

  const SQL = await getSqlJs();
  const dataset = getDatasetById(datasetId);
  const seedDb = new SQL.Database();
  try {
    seedDb.run(dataset.buildSeedSql());
    const exported = seedDb.export();
    snapshotCache.set(datasetId, exported);
    return exported;
  } finally {
    seedDb.close();
  }
}

export async function createFreshDatabase(
  datasetId: DatasetId = DEFAULT_DATASET_ID
): Promise<Database> {
  const SQL = await getSqlJs();
  const snapshot = await getDatasetSnapshot(datasetId);
  const db = new SQL.Database(snapshot);
  db.run('PRAGMA foreign_keys = ON;');
  return db;
}

export function stripSqlCommentsAndStrings(sql: string): string {
  let result = '';
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i];
    const next = sql[i + 1];

    // Line comment -- ...
    if (ch === '-' && next === '-') {
      i += 2;
      while (i < sql.length && sql[i] !== '\n') {
        i++;
      }
      result += ' ';
      continue;
    }

    // Block comment /* ... */
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) {
        i++;
      }
      i += 2;
      result += ' ';
      continue;
    }

    // Single-quoted string literal '...' (handles escaped '')
    if (ch === "'") {
      i++;
      while (i < sql.length) {
        if (sql[i] === "'" && sql[i + 1] === "'") {
          i += 2;
          continue;
        }
        if (sql[i] === "'") {
          i++;
          break;
        }
        i++;
      }
      result += " '' ";
      continue;
    }

    result += ch;
    i++;
  }
  return result;
}

export function hasExecutableSql(sql: string): boolean {
  const withoutComments = stripSqlCommentsAndStrings(sql).replace(/;/g, '').trim();
  return withoutComments.length > 0;
}

export async function runQuery(
  sql: string,
  datasetId: DatasetId = DEFAULT_DATASET_ID
): Promise<QueryResult> {
  if (!hasExecutableSql(sql)) {
    throw new Error('Escribe una consulta SQL antes de ejecutar.');
  }

  const db = await createFreshDatabase(datasetId);
  try {
    const start = nowMs();
    const sets = db.exec(sql);
    const rowsModified = db.getRowsModified();
    const executionMs = Math.max(0, Number((nowMs() - start).toFixed(2)));

    if (sets.length === 0) {
      return {
        columns: [],
        rows: [],
        executionMs,
        rowsModified,
      };
    }

    const last = sets[sets.length - 1];
    return {
      columns: last.columns,
      rows: last.values,
      executionMs,
      rowsModified,
    };
  } finally {
    db.close();
  }
}

export async function previewTable(
  tableName: string,
  limit = 20,
  datasetId: DatasetId = DEFAULT_DATASET_ID
): Promise<QueryResult> {
  const dataset = getDatasetById(datasetId);
  if (!dataset.allowedTableNames.has(tableName)) {
    throw new Error(
      `La tabla "${tableName}" no existe en la base de datos "${dataset.shortName}".`
    );
  }
  const safeLimit = Math.max(1, Math.min(200, Math.floor(limit)));
  return runQuery(`SELECT * FROM "${tableName}" LIMIT ${safeLimit};`, datasetId);
}
