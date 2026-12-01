// In-memory store for rooms
// Structure of a room:
// {
//   id: string,
//   maxParticipants: number, // 2, 3, or 4
//   users: [
//     { socketId: string, peerId: string, username: string, image: string | null }
//   ],
//   countdownStarted: boolean
// }
const rooms = new Map();

/**
 * Creates a new room with a given ID and max participant limit.
 */
function createRoom(roomId, maxParticipants = 4) {
  rooms.set(roomId, {
    id: roomId,
    maxParticipants: parseInt(maxParticipants, 10) || 4,
    users: [],
    countdownStarted: false,
    currentFilter: 'normal'
  });
  return rooms.get(roomId);
}

/**
 * Gets a room by ID.
 */
function getRoom(roomId) {
  return rooms.get(roomId);
}

/**
 * Adds a user to a room.
 * Returns true if successful, false if room is full or doesn't exist.
 */
function addUserToRoom(roomId, socketId, peerId, username) {
  const room = rooms.get(roomId);
  if (!room) return { error: 'Room does not exist' };
  
  if (room.users.length >= room.maxParticipants) {
    return { error: 'Room is full' };
  }

  // Prevent duplicate sockets (unlikely but safe)
  if (room.users.some(u => u.socketId === socketId)) {
    return { error: 'Already in room' };
  }

  const user = { socketId, peerId, username, image: null, isReady: false };
  room.users.push(user);
  return { success: true, room };
}

/**
 * Removes a user from a room by socketId.
 * Returns the updated room, or null if room doesn't exist or was deleted.
 */
function removeUserFromRoom(roomId, socketId) {
  const room = rooms.get(roomId);
  if (!room) return null;

  room.users = room.users.filter(u => u.socketId !== socketId);
  
  // If the room is empty, delete it
  if (room.users.length === 0) {
    rooms.delete(roomId);
    return null;
  }

  return room;
}

/**
 * Finds which room a socket is in, and removes them.
 * Returns { roomId, room } if found and updated, or null.
 */
function handleDisconnect(socketId) {
  for (const [roomId, room] of rooms.entries()) {
    const userIndex = room.users.findIndex(u => u.socketId === socketId);
    if (userIndex !== -1) {
      room.users.splice(userIndex, 1);
      if (room.users.length === 0) {
        rooms.delete(roomId);
        return { roomId, room: null };
      }
      return { roomId, room };
    }
  }
  return null;
}

/**
 * Stores a submitted image for a specific user.
 * Returns true if all users in the room have submitted their images.
 */
function submitImage(roomId, socketId, imageBase64) {
  const room = rooms.get(roomId);
  if (!room) return { error: 'Room not found' };

  const user = room.users.find(u => u.socketId === socketId);
  if (user) {
    user.image = imageBase64;
  }

  const allSubmitted = room.users.every(u => u.image !== null);
  return { success: true, allSubmitted, room };
}

/**
 * Resets all user images to null for a retake.
 */
function resetImages(roomId) {
  const room = rooms.get(roomId);
  if (!room) return null;

  room.users.forEach(u => {
    u.image = null;
    u.isReady = false;
  });
  room.countdownStarted = false;
  return room;
}

/**
 * Toggles the ready state of a user.
 */
function toggleUserReady(roomId, socketId) {
  const room = rooms.get(roomId);
  if (!room) return null;

  const user = room.users.find(u => u.socketId === socketId);
  if (user) {
    user.isReady = !user.isReady;
  }
  return room;
}

module.exports = {
  createRoom,
  getRoom,
  addUserToRoom,
  removeUserFromRoom,
  handleDisconnect,
  submitImage,
  resetImages,
  toggleUserReady
};
