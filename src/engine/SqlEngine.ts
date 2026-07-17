// SQL Engine — wraps sql.js for in-browser SQLite execution
// sql.js is loaded via CDN or bundled; we use the async init pattern

import type { QueryResult } from '../types/game';

type SqlJsDatabase = {
  run: (sql: string) => void;
  exec: (sql: string) => Array<{ columns: string[]; values: (string | number | null)[][] }>;
  close: () => void;
};

type SqlJs = {
  Database: new (data?: ArrayBuffer | null) => SqlJsDatabase;
};

let SQL: SqlJs | null = null;

// Initialize sql.js — loads the WASM module once
export async function initSqlJs(): Promise<void> {
  if (SQL) return;
  // sql.js exports an init function
  // @ts-expect-error sql.js global
  const initSqlJsFn = window.initSqlJs;
  if (initSqlJsFn) {
    SQL = await initSqlJsFn({
      locateFile: (file: string) => `https://sql.js.org/dist/${file}`,
    });
  } else {
    throw new Error('sql.js not loaded. Make sure the CDN script is in index.html');
  }
}

// Create a fresh database for a case (schema + seed data)
export function createCaseDatabase(schema: string, seed: string): SqlJsDatabase {
  if (!SQL) throw new Error('SQL not initialized. Call initSqlJs() first.');
  const db = new SQL.Database();
  db.run(schema);
  db.run(seed);
  return db;
}

// Execute a SQL query against the given database
export function executeQuery(db: SqlJsDatabase, query: string): QueryResult {
  try {
    const trimmed = query.trim();
    if (!trimmed) {
      return { columns: [], rows: [], rowCount: 0, error: 'Empty query.' };
    }

    // Safety: only allow SELECT statements (read-only)
    const upperQuery = trimmed.toUpperCase();
    if (
      !upperQuery.startsWith('SELECT') &&
      !upperQuery.startsWith('WITH') &&
      !upperQuery.startsWith('EXPLAIN')
    ) {
      return {
        columns: [],
        rows: [],
        rowCount: 0,
        error: '⚠️ Only SELECT queries are allowed in the investigation terminal.',
      };
    }

    const results = db.exec(trimmed);

    if (results.length === 0) {
      return {
        columns: [],
        rows: [],
        rowCount: 0,
      };
    }

    const { columns, values } = results[0];
    return {
      columns,
      rows: values,
      rowCount: values.length,
    };
  } catch (err) {
    return {
      columns: [],
      rows: [],
      rowCount: 0,
      error: `SQL Error: ${(err as Error).message}`,
    };
  }
}

// Validate player's query result against expected step criteria
export type ValidationConfig = {
  type: 'row_count' | 'column_match' | 'value_contains' | 'exact_match';
  target: string;
};

export function validateResult(
  result: QueryResult,
  config: ValidationConfig
): { passed: boolean; message: string } {
  if (result.error) {
    return { passed: false, message: 'Your query has an error. Fix it first.' };
  }

  switch (config.type) {
    case 'row_count': {
      const expected = parseInt(config.target, 10);
      const passed = result.rowCount >= expected;
      return {
        passed,
        message: passed
          ? `✓ Query returned ${result.rowCount} rows. Good work!`
          : `Your query returned ${result.rowCount} rows, but we expected at least ${expected}. Try again.`,
      };
    }

    case 'column_match': {
      const passed = result.columns.some(
        col => col.toLowerCase() === config.target.toLowerCase()
      );
      return {
        passed,
        message: passed
          ? `✓ Found column "${config.target}" in results.`
          : `Your query needs to include the column "${config.target}".`,
      };
    }

    case 'value_contains': {
      const targetLower = config.target.toLowerCase();
      const passed = result.rows.some(row =>
        row.some(cell => String(cell).toLowerCase().includes(targetLower))
      );
      return {
        passed,
        message: passed
          ? `✓ Critical data found in results!`
          : `The key value "${config.target}" wasn't found in your results. Refine your query.`,
      };
    }

    case 'exact_match': {
      const targetLower = config.target.toLowerCase();
      const allValues = result.rows.flat().map(v => String(v).toLowerCase());
      const passed = allValues.includes(targetLower);
      return {
        passed,
        message: passed
          ? `✓ Exact match confirmed.`
          : `Expected value "${config.target}" not found. Check your query.`,
      };
    }

    default:
      return { passed: false, message: 'Unknown validation type.' };
  }
}
