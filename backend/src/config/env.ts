import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const schema = z.object({
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('8h'),
  OPERATOR_EMAIL: z.string().email(),
  OPERATOR_PASSWORD: z.string().min(12),
  BACKEND_PORT: z.coerce.number().int().positive().default(3000),
});

export const env = schema.parse(process.env);
