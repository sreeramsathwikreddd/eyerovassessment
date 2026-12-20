import express from 'express';
import cors from 'cors';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { env } from './config/env';
import { initializeDatabase, pool } from './db/pool';
import authRoutes from './routes/auth';
import equipmentRoutes, { setEquipmentSocket } from './routes/equipment';
import { errorHandler } from './middleware/errorHandler';
import { registerSocket } from './realtime/socket';

async function main(): Promise<void> {
  await initializeDatabase();
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, { cors: { origin: true, credentials: true } });
  setEquipmentSocket(io);
  registerSocket(io, pool);
  app.use(cors());
  app.use(express.json({ limit: '32kb' }));
  app.get('/api/health', async (_req, res) => {
    try { await pool.query('SELECT 1'); res.json({ status: 'ok', service: 'eyerov-equipment-tracker', company: 'EyeROV / IROV Technologies Pvt. Ltd.' }); }
    catch { res.status(503).json({ status: 'unavailable' }); }
  });
  app.use('/api/auth', authRoutes);
  app.use('/api/equipment', equipmentRoutes);
  app.use((_req, res) => res.status(404).json({ error: { code: 'not_found', message: 'Route was not found.' } }));
  app.use(errorHandler);
  httpServer.listen(env.BACKEND_PORT, '0.0.0.0', () => console.log(`EyeROV equipment API listening on ${env.BACKEND_PORT}`));
}

main().catch((error: unknown) => { console.error('Backend startup failed', error); process.exit(1); });
