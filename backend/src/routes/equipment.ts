import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db/pool';
import { requireAuth } from '../middleware/auth';
import type { Server } from 'socket.io';

const router = Router();
const statuses = ['available', 'deployed', 'maintenance', 'retired'] as const;
const itemSchema = z.object({ name: z.string().trim().min(1).max(120), type: z.string().trim().min(1).max(80), status: z.enum(statuses) });
const statusSchema = z.object({ status: z.enum(statuses) });
let io: Server;
export function setEquipmentSocket(server: Server): void { io = server; }

router.get('/', async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 120) : '';
    const type = typeof req.query.type === 'string' ? req.query.type : '';
    const status = statuses.includes(req.query.status as typeof statuses[number]) ? req.query.status : '';
    const { rows } = await pool.query(
      `SELECT id, name, type, status, created_at, updated_at FROM equipment
       WHERE ($1 = '' OR name ILIKE '%' || $1 || '%' OR type ILIKE '%' || $1 || '%')
         AND ($2 = '' OR type = $2) AND ($3 = '' OR status = $3)
       ORDER BY updated_at DESC, name ASC`, [q, type, status],
    );
    res.json({ equipment: rows });
  } catch (error) { next(error); }
});

router.post('/', requireAuth, async (req, res, next) => {
  const parsed = itemSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: 'validation_error', message: 'Provide a name, type, and valid status.' } });
  try {
    const { rows: [equipment] } = await pool.query(
      'INSERT INTO equipment (name, type, status) VALUES ($1, $2, $3) RETURNING id, name, type, status, created_at, updated_at',
      [parsed.data.name, parsed.data.type, parsed.data.status],
    );
    io.emit('equipment:created', equipment);
    res.status(201).json({ equipment });
  } catch (error) { next(error); }
});

router.put('/:id', requireAuth, async (req, res, next) => {
  const parsed = itemSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: 'validation_error', message: 'Provide a name, type, and valid status.' } });
  try {
    const { rows } = await pool.query(
      'UPDATE equipment SET name=$1, type=$2, status=$3, updated_at=now() WHERE id=$4 RETURNING id, name, type, status, created_at, updated_at',
      [parsed.data.name, parsed.data.type, parsed.data.status, req.params.id],
    );
    if (!rows[0]) return res.status(404).json({ error: { code: 'not_found', message: 'Equipment item was not found.' } });
    io.emit('equipment:updated', rows[0]);
    res.json({ equipment: rows[0] });
  } catch (error) { next(error); }
});

router.patch('/:id/status', requireAuth, async (req, res, next) => {
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: 'validation_error', message: 'Choose a valid equipment status.' } });
  try {
    const { rows } = await pool.query(
      'UPDATE equipment SET status=$1, updated_at=now() WHERE id=$2 RETURNING id, name, type, status, created_at, updated_at',
      [parsed.data.status, req.params.id],
    );
    if (!rows[0]) return res.status(404).json({ error: { code: 'not_found', message: 'Equipment item was not found.' } });
    io.emit('equipment:updated', rows[0]);
    res.json({ equipment: rows[0] });
  } catch (error) { next(error); }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const result = await pool.query('DELETE FROM equipment WHERE id=$1 RETURNING id', [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ error: { code: 'not_found', message: 'Equipment item was not found.' } });
    io.emit('equipment:deleted', { id: result.rows[0].id });
    res.status(204).end();
  } catch (error) { next(error); }
});

export default router;
