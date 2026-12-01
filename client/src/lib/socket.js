import { io } from 'socket.io-client';

let socketInstance = null;

export function getSocket() {
  if (!socketInstance) {
    const url = (import.meta.env.VITE_API_URL || '').trim() || undefined;
    socketInstance = io(url, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnectionAttempts: 2,
      timeout: 3500,
    });
  }
  return socketInstance;
}
