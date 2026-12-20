import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { pool } from '../db/pool';
import { env } from '../config/env';
import { requireAuth, type AuthRequest } from '../middleware/auth';

const router = Router();
const loginSchema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(200) });

router.post('/login', async (req, res, next) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: 'validation_error', message: 'Enter a valid email and password.' } });
  try {
    const result = await pool.query('SELECT id, email, password_hash FROM operators WHERE email = $1', [parsed.data.email.toLowerCase()]);
    const operator = result.rows[0];
    if (!operator || !(await bcrypt.compare(parsed.data.password, operator.password_hash))) {
      return res.status(401).json({ error: { code: 'invalid_credentials', message: 'Email or password is incorrect.' } });
    }
    const token = jwt.sign({ email: operator.email }, env.JWT_SECRET, { subject: operator.id, expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });
    return res.json({ token, operator: { id: operator.id, email: operator.email } });
  } catch (error) { return next(error); }
});

router.get('/me', requireAuth, (req: AuthRequest, res) => res.json({ operator: req.operator }));
export default router;
