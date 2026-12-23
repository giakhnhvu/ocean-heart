import { Pool } from 'pg';

/** @type {import('pg').Pool} */
export const postgresPool = new Pool({
  connectionString: process.env.POSTGRES_URL,
});
