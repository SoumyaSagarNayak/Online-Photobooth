import { io } from 'socket.io-client';

// Use environment variable if present, otherwise default to local server
const SOCKET_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

export const socket = io(SOCKET_URL, {
  autoConnect: false // Connect manually when entering room or creating room
});
