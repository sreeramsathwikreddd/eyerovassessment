import type { Server } from 'socket.io';
import type { Pool } from 'pg';

export function registerSocket(io: Server, pool: Pool): void {
  io.on('connection', (socket) => {
    socket.on('equipment:resync', async () => {
      try {
        const { rows } = await pool.query(
          'SELECT id, name, type, status, created_at, updated_at FROM equipment ORDER BY updated_at DESC, name ASC',
        );
        socket.emit('equipment:snapshot', rows);
      } catch {
        socket.emit('equipment:error', { message: 'Could not refresh equipment. Please reconnect.' });
      }
    });
    socket.emit('connection:ready', { connected: true });
  });
}
