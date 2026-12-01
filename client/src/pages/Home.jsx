import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Aperture, ArrowRight, Users, Hash, Sparkles } from 'lucide-react';
import { socket } from '../utils/socket';

const CAPACITY_OPTIONS = [
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
];

export default function Home() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('create'); // 'create' | 'join'
  const [username, setUsername] = useState(() => sessionStorage.getItem('username') || '');
  const [roomCode, setRoomCode] = useState('');
  const [maxParticipants, setMaxParticipants] = useState('4');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      socket.off('room-created');
      socket.off('connect_error');
    };
  }, []);

  const handleCreateRoom = (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Enter a display name to continue.');
      return;
    }

    setError('');
    setLoading(true);
    const cleanName = username.trim();
    sessionStorage.setItem('username', cleanName);

    let settled = false;
    const timeoutId = setTimeout(() => {
      if (!settled) {
        settled = true;
        setLoading(false);
        setError('Could not reach the studio server. Make sure the backend is running.');
        socket.off('room-created', onRoomCreated);
        socket.off('connect_error', onConnectError);
      }
    }, 6000);

    const onRoomCreated = ({ roomId }) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeoutId);
      socket.off('connect_error', onConnectError);
      setLoading(false);
      navigate(`/room/${roomId}`, {
        state: { username: cleanName, isHost: true, maxParticipants: parseInt(maxParticipants, 10) }
      });
    };

    const onConnectError = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timeoutId);
      socket.off('room-created', onRoomCreated);
      setLoading(false);
      setError('Unable to connect to the server. Please check that it is running.');
    };

    socket.once('room-created', onRoomCreated);
    socket.once('connect_error', onConnectError);

    if (!socket.connected) {
      socket.connect();
    }
    socket.emit('create-room', { maxParticipants: parseInt(maxParticipants, 10) });
  };

  const handleJoinRoom = (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Enter a display name to continue.');
      return;
    }
    if (!roomCode.trim()) {
      setError('Enter a 6-character room code.');
      return;
    }

    setError('');
    const cleanName = username.trim();
    const cleanCode = roomCode.trim().toUpperCase();
    sessionStorage.setItem('username', cleanName);

    navigate(`/room/${cleanCode}`, {
      state: { username: cleanName, isHost: false }
    });
  };

  return (
    <div className="min-h-screen studio-backdrop relative flex flex-col items-center justify-center px-4 py-10 overflow-hidden">
      {/* Subtle Architectural Dot Grid */}
      <div className="absolute inset-0 studio-grid opacity-60 pointer-events-none" />

      <main className="relative z-10 w-full max-w-[430px] animate-fade-up">
        {/* Minimal Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-hairline text-[11px] font-medium tracking-wide text-ink-muted mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse" />
            REALTIME STUDIO BOOTH
          </div>

          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-hairline flex items-center justify-center shadow-inner">
              <Aperture className="w-5 h-5 text-accent-cyan" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              SnapBooth
            </h1>
          </div>

          <p className="text-sm text-ink-muted max-w-xs mx-auto leading-relaxed">
            Minimalist multiplayer photo booth. Sync cameras, pick a filter, and shoot together.
          </p>
        </div>

        {/* Main Studio Card */}
        <div className="bg-surface-1/85 backdrop-blur-xl border border-hairline rounded-2xl p-6 sm:p-7 shadow-[0_24px_64px_rgba(0,0,0,0.65)]">
          {/* Mode Segmented Control */}
          <div className="grid grid-cols-2 p-1 bg-canvas/80 border border-hairline-soft rounded-xl mb-6">
            <button
              type="button"
              onClick={() => { setMode('create'); setError(''); }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                mode === 'create'
                  ? 'bg-surface-2 text-ink shadow-sm border border-hairline'
                  : 'text-ink-subtle hover:text-ink-muted'
              }`}
            >
              Create Booth
            </button>
            <button
              type="button"
              onClick={() => { setMode('join'); setError(''); }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                mode === 'join'
                  ? 'bg-surface-2 text-ink shadow-sm border border-hairline'
                  : 'text-ink-subtle hover:text-ink-muted'
              }`}
            >
              Join Booth
            </button>
          </div>

          {error && (
            <div className="mb-5 px-3.5 py-2.5 rounded-lg bg-accent-red/10 border border-accent-red/25 text-accent-red text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={mode === 'create' ? handleCreateRoom : handleJoinRoom} className="space-y-5">
            {/* Display Name Input */}
            <div>
              <label htmlFor="display-name" className="block text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-2">
                Display Name
              </label>
              <input
                id="display-name"
                type="text"
                placeholder="e.g. Alex"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={24}
                className="w-full bg-surface-2/80 border border-hairline rounded-xl px-4 py-3 text-sm text-ink placeholder-ink-subtle focus:outline-none focus:border-accent-cyan/70 focus:bg-surface-2 transition-all"
              />
            </div>

            {mode === 'create' ? (
              /* Capacity Selector Pills */
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-ink-subtle" />
                    Booth Capacity
                  </label>
                  <span className="text-[11px] text-ink-subtle">Up to {maxParticipants} people</span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {CAPACITY_OPTIONS.map((opt) => {
                    const active = maxParticipants === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setMaxParticipants(opt.value)}
                        className={`py-2.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-accent-cyan/15 border-accent-cyan/60 text-accent-cyan shadow-[0_0_20px_rgba(34,211,238,0.12)]'
                            : 'bg-surface-2/60 border-hairline text-ink-muted hover:text-ink hover:border-white/20'
                        }`}
                      >
                        {opt.label} <span className="text-xs font-normal opacity-75">cam</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Room Code Input */
              <div>
                <label htmlFor="room-code" className="block text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-2">
                  Room Code
                </label>
                <div className="relative">
                  <Hash className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="room-code"
                    type="text"
                    placeholder="ABC123"
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                    maxLength={6}
                    className="w-full bg-surface-2/80 border border-hairline rounded-xl pl-10 pr-4 py-3 text-sm font-mono tracking-[0.2em] uppercase text-ink placeholder-ink-subtle placeholder:tracking-normal placeholder:font-sans focus:outline-none focus:border-accent-purple/70 focus:bg-surface-2 transition-all"
                  />
                </div>
              </div>
            )}

            {/* Primary CTA */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black hover:bg-white/90 disabled:opacity-50 font-semibold text-sm rounded-xl py-3.5 px-5 flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_8px_24px_rgba(255,255,255,0.12)] active:scale-[0.99]"
            >
              <span>
                {loading
                  ? 'Opening Studio...'
                  : mode === 'create'
                    ? 'Create Photo Booth'
                    : 'Enter Photo Booth'}
              </span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>

        {/* Minimal Footer Capabilities */}
        <div className="mt-6 flex items-center justify-center gap-4 text-[11px] text-ink-subtle">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-accent-purple" />
            Synced Filters
          </span>
          <span className="w-1 h-1 rounded-full bg-white/15" />
          <span>10 Strip &amp; Grid Layouts</span>
          <span className="w-1 h-1 rounded-full bg-white/15" />
          <span>Instant PNG</span>
        </div>
      </main>
    </div>
  );
}
