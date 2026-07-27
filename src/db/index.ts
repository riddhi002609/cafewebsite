import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from './schema';

const dbPath = process.env.SQLITE_DB_PATH || 'sqlite.db';

console.log(`ℹ️ Initializing SQLite database at: ${dbPath}`);

const rawClient = new Database(dbPath);

export const client = rawClient;
export const db = drizzle(rawClient, { schema });


