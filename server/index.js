const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const {
  createRoom,
  getRoom,
  addUserToRoom,
  handleDisconnect,
  submitImage,
  resetImages,
  toggleUserReady
} = require('./rooms');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // Allows connecting from local dev client or Vercel
    methods: ['GET', 'POST']
  }
});

// Simple health check endpoint
app.get('/health', (req, res) => {
  res.send({ status: 'ok', time: new Date() });
});

// Generate a random 6-character uppercase alphanumeric room code
function generateRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // 1. Create room
  socket.on('create-room', ({ maxParticipants }) => {
    let roomId = generateRoomCode();
    // Guarantee room ID is unique
    while (getRoom(roomId)) {
      roomId = generateRoomCode();
    }
    
    createRoom(roomId, maxParticipants);
    console.log(`Room created: ${roomId} with max participants: ${maxParticipants}`);
    socket.emit('room-created', { roomId });
  });

  // 2. Join room
  socket.on('join-room', ({ roomId, peerId, username }) => {
    const cleanRoomId = roomId.trim().toUpperCase();
    const result = addUserToRoom(cleanRoomId, socket.id, peerId, username);

    if (result.error) {
      console.log(`Join error for socket ${socket.id} in room ${cleanRoomId}: ${result.error}`);
      socket.emit('join-error', { message: result.error });
      return;
    }

    // Join Socket.io room channel
    socket.join(cleanRoomId);
    console.log(`${username} (Socket: ${socket.id}, Peer: ${peerId}) joined room ${cleanRoomId}`);

    // Store room ID on the socket metadata for ease of access during disconnect
    socket.roomId = cleanRoomId;

    // Send updated user list and current filter to everyone in the room
    io.to(cleanRoomId).emit('room-users', {
      roomId: cleanRoomId,
      maxParticipants: result.room.maxParticipants,
      currentFilter: result.room.currentFilter,
      users: result.room.users.map(u => ({
        socketId: u.socketId,
        peerId: u.peerId,
        username: u.username,
        isReady: u.isReady
      }))
    });
  });

  // 3. Start countdown
  socket.on('start-countdown', () => {
    const roomId = socket.roomId;
    if (!roomId) return;

    const room = getRoom(roomId);
    if (room) {
      room.countdownStarted = true;
      // Broadcast to everyone in the room that countdown is starting
      io.to(roomId).emit('countdown-start');
      console.log(`Countdown started in room ${roomId}`);
    }
  });

  // 4. Submit image
  socket.on('submit-image', ({ image }) => {
    const roomId = socket.roomId;
    if (!roomId) return;

    console.log(`Image submitted by ${socket.id} in room ${roomId}`);
    const result = submitImage(roomId, socket.id, image);

    if (result.error) {
      socket.emit('error', { message: result.error });
      return;
    }

    const { allSubmitted, room } = result;

    if (allSubmitted) {
      // Send all images to everyone in the room
      const imagesList = room.users.map(u => ({
        peerId: u.peerId,
        username: u.username,
        image: u.image
      }));
      
      io.to(roomId).emit('all-images', { images: imagesList });
      console.log(`All images collected for room ${roomId}. Broadcasting results.`);
    }
  });

  // 5. Retake trigger
  socket.on('retake', () => {
    const roomId = socket.roomId;
    if (!roomId) return;

    resetImages(roomId);
    io.to(roomId).emit('retake-triggered');
    console.log(`Retake triggered in room ${roomId}`);
  });

  // 5.5 Filter change sync
  socket.on('filter-change', ({ roomId, filter }) => {
    const cleanRoomId = (roomId || socket.roomId || '').trim().toUpperCase();
    const room = getRoom(cleanRoomId);
    if (room) {
      room.currentFilter = filter;
    }
    console.log(`Filter change in room ${cleanRoomId} to: ${filter}`);
    io.to(cleanRoomId).emit('filter-change', { filter });
  });

  // 6. Manual leave room
  // 6. Toggle Ready state
  socket.on('toggle-ready', () => {
    const roomId = socket.roomId;
    if (!roomId) return;

    const room = toggleUserReady(roomId, socket.id);
    if (room) {
      console.log(`Ready status toggled for socket: ${socket.id} in room: ${roomId}`);
      io.to(roomId).emit('room-users', {
        roomId,
        maxParticipants: room.maxParticipants,
        users: room.users.map(u => ({
          socketId: u.socketId,
          peerId: u.peerId,
          username: u.username,
          isReady: u.isReady
        }))
      });
    }
  });

  socket.on('leave-room', () => {
    handleUserLeaving(socket);
  });

  // 7. Disconnection
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    handleUserLeaving(socket);
  });
});

function handleUserLeaving(socket) {
  const roomId = socket.roomId;
  if (!roomId) return;

  const result = handleDisconnect(socket.id);
  socket.leave(roomId);
  socket.roomId = null;

  if (result && result.room) {
    // Broadcast updated user list to remaining users
    io.to(roomId).emit('room-users', {
      roomId,
      maxParticipants: result.room.maxParticipants,
      users: result.room.users.map(u => ({
        socketId: u.socketId,
        peerId: u.peerId,
        username: u.username,
        isReady: u.isReady
      }))
    });

    // Check if the remaining users have all submitted images (if a countdown/capture was active)
    const allSubmitted = result.room.users.every(u => u.image !== null);
    const hasActiveImages = result.room.users.some(u => u.image !== null);
    
    if (allSubmitted && hasActiveImages) {
      const imagesList = result.room.users.map(u => ({
        peerId: u.peerId,
        username: u.username,
        image: u.image
      }));
      io.to(roomId).emit('all-images', { images: imagesList });
    }
  } else {
    console.log(`Room ${roomId} is now empty and has been removed.`);
  }
}

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
