import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Plus, LogIn } from 'lucide-react';
import { socket } from '../utils/socket';

export default function Home() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [maxParticipants, setMaxParticipants] = useState('4');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle Create Room
  const handleCreateRoom = (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Please enter a display name first.');
      return;
    }
    setError('');
    setLoading(true);

    // Save username in session storage
    sessionStorage.setItem('username', username.trim());

    // Connect socket if not connected
    if (!socket.connected) {
      socket.connect();
    }

    // Emit create-room
    socket.emit('create-room', { maxParticipants: parseInt(maxParticipants, 10) });

    // Listen for room code back
    socket.once('room-created', ({ roomId }) => {
      setLoading(false);
      navigate(`/room/${roomId}`, { 
        state: { username: username.trim(), isHost: true, maxParticipants: parseInt(maxParticipants, 10) } 
      });
    });
  };

  // Handle Join Room
  const handleJoinRoom = (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Please enter a display name first.');
      return;
    }
    if (!roomCode.trim()) {
      setError('Please enter a room code.');
      return;
    }
    setError('');

    const cleanRoomCode = roomCode.trim().toUpperCase();
    sessionStorage.setItem('username', username.trim());

    navigate(`/room/${cleanRoomCode}`, {
      state: { username: username.trim(), isHost: false }
    });
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-4">
      {/* Container Card */}
      <div className="w-full max-w-md bg-surface-1 border border-hairline rounded-xl p-8 shadow-2xl relative overflow-hidden">
        {/* Decorative Top Accent Light Bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent-purple via-accent-cyan to-accent-blue" />
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-1 bg-surface-2 border border-hairline rounded-lg mb-4 w-16 h-16 overflow-hidden">
            <img src="/scribble-circle.webp" alt="Logo" className="w-full h-full object-contain animate-pulse" />
          </div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1">
            Multiperson Realtime
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-ink leading-tight">
            PHOTO BOOTH
          </h1>
          <p className="text-sm text-ink-subtle mt-2">
            Gather your friends, strike a pose, and snap together.
          </p>
        </div>

        {error && (
          <div className="bg-red-950/50 border border-accent-red/30 text-red-200 text-xs rounded-md p-3 mb-6">
            {error}
          </div>
        )}

        {/* User Profile Segment */}
        <div className="mb-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
            Your Display Name
          </label>
          <input
            type="text"
            placeholder="e.g. Alex"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-surface-2 border border-hairline rounded-md px-4 py-2.5 text-ink placeholder-ink-subtle focus:outline-none focus:border-accent-cyan transition-colors"
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-6 border-t border-hairline/55 pt-6">
          {/* Create Room Form */}
          <form onSubmit={handleCreateRoom} className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-accent-cyan">
              Create a New Booth
            </h2>
            
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-ink-muted mb-2">
                  Max Participants
                </label>
                <select
                  value={maxParticipants}
                  onChange={(e) => setMaxParticipants(e.target.value)}
                  className="w-full bg-surface-2 border border-hairline rounded-md px-3 py-2.5 text-ink focus:outline-none focus:border-accent-cyan transition-colors"
                >
                  <option value="2">2 Participants</option>
                  <option value="3">3 Participants</option>
                  <option value="4">4 Participants</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-ink text-canvas hover:bg-ink-muted disabled:bg-ink-subtle font-semibold text-sm rounded-md px-5 py-2.5 flex items-center justify-center gap-2 transition-all cursor-pointer h-[46px]"
              >
                <Plus className="w-4 h-4" />
                {loading ? 'Creating...' : 'Create'}
              </button>
            </div>
          </form>

          {/* Separator Divider */}
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-hairline/30"></div>
            <span className="flex-shrink mx-4 text-xs text-ink-subtle uppercase font-semibold">Or</span>
            <div className="flex-grow border-t border-hairline/30"></div>
          </div>

          {/* Join Room Form */}
          <form onSubmit={handleJoinRoom} className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-accent-purple">
              Join Existing Room
            </h2>
            <div className="flex gap-4">
              <input
                type="text"
                placeholder="Enter Room Code"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
                className="flex-1 bg-surface-2 border border-hairline rounded-md px-4 py-2.5 text-ink placeholder-ink-subtle focus:outline-none focus:border-accent-purple transition-colors uppercase"
                maxLength={6}
              />
              <button
                type="submit"
                className="bg-surface-2 border border-hairline hover:bg-surface-3 font-semibold text-sm text-ink rounded-md px-5 py-2.5 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                Join
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
