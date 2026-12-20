import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import { env } from '../config/env';

export const pool = new Pool({ connectionString: env.DATABASE_URL });

export async function initializeDatabase(): Promise<void> {
  const fs = await import('node:fs/promises');
  const path = await import('node:path');
  const schema = await fs.readFile(path.join(__dirname, 'schema.sql'), 'utf8');
  const seed = await fs.readFile(path.join(__dirname, 'seed.sql'), 'utf8');
  await pool.query(schema);
  const passwordHash = await bcrypt.hash(env.OPERATOR_PASSWORD, 12);
  await pool.query(
    `INSERT INTO operators (email, password_hash) VALUES ($1, $2)
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    [env.OPERATOR_EMAIL.toLowerCase(), passwordHash],
  );
  await pool.query(seed);
}
