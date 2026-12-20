import { io, type Socket } from 'socket.io-client';
import { getToken } from '../api/client';
import type { Equipment } from '../types/equipment';

export type RealtimeHandlers = {
  snapshot: (items: Equipment[]) => void;
  created: (item: Equipment) => void;
  updated: (item: Equipment) => void;
  deleted: (id: string) => void;
  connection: (connected: boolean) => void;
};

export function connectEquipment(handlers: RealtimeHandlers): Socket {
  const socket = io({ path: import.meta.env.VITE_SOCKET_PATH || '/socket.io', auth: { token: getToken() } });
  socket.on('connect', () => { handlers.connection(true); socket.emit('equipment:resync'); });
  socket.on('disconnect', () => handlers.connection(false));
  socket.on('equipment:snapshot', handlers.snapshot);
  socket.on('equipment:created', handlers.created);
  socket.on('equipment:updated', handlers.updated);
  socket.on('equipment:deleted', ({ id }: { id: string }) => handlers.deleted(id));
  return socket;
}
