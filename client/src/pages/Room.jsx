import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import {
  Camera,
  Copy,
  Check,
  Users,
  ArrowLeft,
  Sparkles,
  RefreshCw,
  Share2,
} from 'lucide-react';
import { socket } from '../utils/socket';
import { initPeer } from '../utils/peer';
import { getCameraStream, stopCameraStream } from '../utils/camera';
import { generateCombinedImage } from '../utils/canvas';
import CameraGrid from '../components/CameraGrid';
import TemplateSelector from '../components/TemplateSelector';
import Countdown from '../components/Countdown';
import Preview from '../components/Preview';
import FilterSelector from '../components/FilterSelector';
import { applyFilter } from '../utils/filters';

export default function Room() {
  const { roomId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // 1. Core user state
  const [username, setUsername] = useState(
    location.state?.username || sessionStorage.getItem('username') || ''
  );
  const [showNameModal, setShowNameModal] = useState(!username);
  const [inputName, setInputName] = useState('');

  // 2. Room & Participant State
  const [participants, setParticipants] = useState([]);
  const [maxParticipants, setMaxParticipants] = useState(location.state?.maxParticipants || 4);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  // 3. Media & Connection State
  const [localStream, setLocalStream] = useState(null);
  const [myPeerId, setMyPeerId] = useState(null);
  const [peers, setPeers] = useState([]);

  const participantsRef = useRef([]);
  const localStreamRef = useRef(null);
  const peersRef = useRef([]);
  const peerInstanceRef = useRef(null);

  // 4. Photo Booth Gameplay State
  const [selectedTemplate, setSelectedTemplate] = useState('grid-2x2');
  const [countdownActive, setCountdownActive] = useState(false);
  const [waitingForOthers, setWaitingForOthers] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [allSubmissions, setAllSubmissions] = useState([]);

  // 5. Photo Filter State (Room-Wide Synchronized)
  const [selectedFilter, setSelectedFilter] = useState('normal');
  const selectedFilterRef = useRef('normal');

  useEffect(() => {
    selectedFilterRef.current = selectedFilter;
  }, [selectedFilter]);

  const handleFilterChange = (filterName) => {
    setSelectedFilter(filterName);
    socket.emit('filter-change', { roomId, filter: filterName });
  };

  // Derived state for hosts and ready statuses
  const isHost = participants.length > 0 && participants[0].peerId === myPeerId;
  const myParticipantInfo = participants.find((p) => p.peerId === myPeerId);
  const amIReady = myParticipantInfo ? myParticipantInfo.isReady : false;
  const isSolo = participants.length <= 1;
  const allPeersReady = participants.length > 1 && participants.slice(1).every((p) => p.isReady);
  const canSnap = isHost && !countdownActive && !waitingForOthers && (isSolo || allPeersReady);

  const toggleReady = () => {
    socket.emit('toggle-ready');
  };

  useEffect(() => { participantsRef.current = participants; }, [participants]);
  useEffect(() => { localStreamRef.current = localStream; }, [localStream]);
  useEffect(() => { peersRef.current = peers; }, [peers]);

  const handleNameSubmit = (e) => {
    e.preventDefault();
    if (!inputName.trim()) return;
    const name = inputName.trim();
    setUsername(name);
    sessionStorage.setItem('username', name);
    setShowNameModal(false);
  };

  const addOrUpdatePeerStream = useCallback((peerId, stream, call) => {
    setPeers((prev) => {
      const exists = prev.some((p) => p.peerId === peerId);
      if (exists) {
        return prev.map((p) => (p.peerId === peerId ? { ...p, stream, call } : p));
      }
      const participant = participantsRef.current.find((p) => p.peerId === peerId);
      const name = participant ? participant.username : 'Friend';
      return [...prev, { peerId, username: name, stream, call }];
    });
  }, []);

  const removePeerStream = useCallback((peerId) => {
    setPeers((prev) => prev.filter((p) => p.peerId !== peerId));
  }, []);

  // Main Room initialization effect
  useEffect(() => {
    if (!username) return;

    let peerObj = null;
    let localMediaStream = null;
    let cancelled = false;

    async function setupRoom() {
      try {
        setError('');
        localMediaStream = await getCameraStream();
        if (cancelled) {
          stopCameraStream(localMediaStream);
          return;
        }
        setLocalStream(localMediaStream);

        peerObj = await initPeer();
        if (cancelled) {
          peerObj.destroy();
          return;
        }
        peerInstanceRef.current = peerObj;
        setMyPeerId(peerObj.id);

        if (!socket.connected) {
          socket.connect();
        }

        socket.emit('join-room', {
          roomId,
          peerId: peerObj.id,
          username,
        });

        peerObj.on('call', (call) => {
          call.answer(localMediaStream);

          call.on('stream', (remoteStream) => {
            addOrUpdatePeerStream(call.peer, remoteStream, call);
          });

          call.on('close', () => {
            removePeerStream(call.peer);
          });
        });

        socket.on('room-users', ({ maxParticipants: limit, users, currentFilter }) => {
          setParticipants(users);
          setMaxParticipants(limit);
          if (currentFilter) {
            setSelectedFilter(currentFilter);
          }
        });

        socket.on('join-error', ({ message }) => {
          setError(message);
          cleanup();
        });

        socket.on('countdown-start', () => {
          setCountdownActive(true);
        });

        socket.on('all-images', ({ images }) => {
          setAllSubmissions(images);
          setWaitingForOthers(false);
          setCountdownActive(false);
        });

        socket.on('retake-triggered', () => {
          setPreviewUrl(null);
          setAllSubmissions([]);
          setWaitingForOthers(false);
        });

        socket.on('filter-change', ({ filter }) => {
          setSelectedFilter(filter);
        });
      } catch (err) {
        console.error('Setup room failure:', err);
        if (!cancelled) {
          setError('Camera permission denied or studio connection failed.');
        }
      }
    }

    setupRoom();

    return () => {
      cancelled = true;
      cleanup();
    };

    function cleanup() {
      if (localMediaStream) {
        stopCameraStream(localMediaStream);
      }
      socket.emit('leave-room');
      socket.off('room-users');
      socket.off('join-error');
      socket.off('countdown-start');
      socket.off('all-images');
      socket.off('retake-triggered');
      socket.off('filter-change');

      peersRef.current.forEach((p) => p.call?.close());

      if (peerObj) {
        peerObj.destroy();
      }
    }
  }, [roomId, username, retryCount, addOrUpdatePeerStream, removePeerStream]);

  // Synchronize outbound WebRTC calls
  useEffect(() => {
    if (!myPeerId || !localStream || !peerInstanceRef.current) return;

    participants.forEach((part) => {
      if (part.peerId === myPeerId) return;
      const alreadyConnected = peersRef.current.some((p) => p.peerId === part.peerId);
      if (alreadyConnected) return;

      if (myPeerId < part.peerId) {
        const call = peerInstanceRef.current.call(part.peerId, localStream);
        if (!call) return;

        setPeers((prev) => [
          ...prev,
          { peerId: part.peerId, username: part.username, stream: null, call },
        ]);

        call.on('stream', (remoteStream) => {
          addOrUpdatePeerStream(part.peerId, remoteStream, call);
        });

        call.on('error', () => {
          removePeerStream(part.peerId);
        });

        call.on('close', () => {
          removePeerStream(part.peerId);
        });
      }
    });

    const currentParticipantPeerIds = participants.map((p) => p.peerId);
    setPeers((prev) => {
      prev.forEach((p) => {
        if (!currentParticipantPeerIds.includes(p.peerId) && p.peerId !== myPeerId) {
          p.call?.close();
        }
      });
      return prev.filter((p) => currentParticipantPeerIds.includes(p.peerId));
    });
  }, [participants, myPeerId, localStream, addOrUpdatePeerStream, removePeerStream]);

  // Compile final image when submissions arrive or template changes
  useEffect(() => {
    if (allSubmissions.length > 0) {
      async function compileCanvas() {
        try {
          const combinedPng = await generateCombinedImage(allSubmissions, selectedTemplate, roomId);
          setPreviewUrl(combinedPng);
        } catch (e) {
          console.error('Canvas compilation error:', e);
        }
      }
      compileCanvas();
    }
  }, [allSubmissions, selectedTemplate, roomId]);

  const copyRoomLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomId).then(() => {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    });
  };

  const triggerStartCountdown = () => {
    socket.emit('start-countdown');
  };

  const captureAndSubmitFrame = async () => {
    if (!localStreamRef.current) return;
    setWaitingForOthers(true);

    try {
      const video = document.createElement('video');
      video.srcObject = localStreamRef.current;
      video.muted = true;
      video.playsInline = true;

      video.onloadedmetadata = () => {
        video.play().then(() => {
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 480;
          const ctx = canvas.getContext('2d');

          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          applyFilter(canvas, selectedFilterRef.current);

          const base64Image = canvas.toDataURL('image/png');
          socket.emit('submit-image', { image: base64Image });
          video.srcObject = null;
        });
      };
    } catch (e) {
      console.error('Local capture failed:', e);
      setWaitingForOthers(false);
    }
  };

  const triggerRetake = () => {
    socket.emit('retake');
  };

  // Direct URL entry name prompt
  if (showNameModal) {
    return (
      <div className="min-h-screen studio-backdrop flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-surface-1/90 backdrop-blur-xl border border-hairline rounded-2xl p-6 sm:p-7 shadow-2xl animate-fade-up">
          <span className="inline-block text-[10px] font-mono uppercase tracking-[0.2em] text-accent-cyan mb-2">
            Room {roomId}
          </span>
          <h2 className="text-xl font-bold tracking-tight text-ink mb-1.5">Enter Photo Booth</h2>
          <p className="text-xs text-ink-muted mb-5 leading-relaxed">
            Choose a display name to join your friends in this studio session.
          </p>
          <form onSubmit={handleNameSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="e.g. Charlie"
              value={inputName}
              onChange={(e) => setInputName(e.target.value)}
              maxLength={24}
              className="w-full bg-surface-2 border border-hairline rounded-xl px-4 py-3 text-sm text-ink placeholder-ink-subtle focus:outline-none focus:border-accent-cyan/70"
              required
              autoFocus
            />
            <button
              type="submit"
              className="w-full bg-white text-black hover:bg-white/90 font-semibold text-sm rounded-xl py-3 cursor-pointer transition-all"
            >
              Join Studio
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Error state with Retry + Home
  if (error) {
    return (
      <div className="min-h-screen studio-backdrop flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm bg-surface-1/90 backdrop-blur-xl border border-hairline rounded-2xl p-7 text-center shadow-2xl animate-fade-up">
          <div className="w-11 h-11 rounded-full bg-accent-red/10 border border-accent-red/25 flex items-center justify-center mx-auto mb-4">
            <Camera className="w-5 h-5 text-accent-red" />
          </div>
          <h2 className="text-lg font-bold mb-1.5 text-ink">Unable to Enter Booth</h2>
          <p className="text-xs text-ink-muted mb-6 leading-relaxed">{error}</p>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex-1 bg-surface-2 border border-hairline hover:bg-surface-3 text-ink font-semibold text-xs rounded-xl py-3 cursor-pointer transition-colors"
            >
              Back Home
            </button>
            <button
              type="button"
              onClick={() => setRetryCount((c) => c + 1)}
              className="flex-1 bg-white text-black hover:bg-white/90 font-semibold text-xs rounded-xl py-3 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen studio-backdrop flex flex-col">
      {/* Floating Studio Top Bar */}
      <header className="sticky top-0 z-30 border-b border-hairline-soft bg-canvas/75 backdrop-blur-xl">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Back + Room Code + Capacity */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              aria-label="Leave room"
              className="w-9 h-9 rounded-xl bg-surface-1 hover:bg-surface-2 border border-hairline flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={copyRoomCode}
              title="Copy room code"
              className="group flex items-center gap-2 bg-surface-1 hover:bg-surface-2 border border-hairline rounded-xl px-3 py-1.5 cursor-pointer transition-colors"
            >
              <span className="text-[11px] text-ink-subtle uppercase tracking-wider font-medium">
                Room
              </span>
              <span className="text-sm font-mono font-semibold text-accent-cyan tracking-wider">
                {roomId}
              </span>
              {copiedCode ? (
                <Check className="w-3.5 h-3.5 text-accent-green" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-ink-subtle group-hover:text-ink transition-colors" />
              )}
            </button>

            <div className="hidden xs:flex sm:flex items-center gap-1.5 bg-white/[0.03] border border-hairline-soft rounded-xl px-2.5 py-1.5 text-xs text-ink-muted">
              <Users className="w-3.5 h-3.5 text-ink-subtle" />
              <span className="font-mono font-medium">
                {participants.length}/{maxParticipants}
              </span>
            </div>
          </div>

          {/* Right: Share + Ready / Snap */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyRoomLink}
              className="bg-surface-1 hover:bg-surface-2 border border-hairline text-ink text-xs font-semibold rounded-xl px-3.5 py-2 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-accent-green" />
                  <span className="text-accent-green">Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-ink-muted" />
                  <span className="hidden sm:inline">Invite Link</span>
                  <span className="sm:hidden">Invite</span>
                </>
              )}
            </button>

            {!isHost && participants.length > 1 && (
              <button
                type="button"
                onClick={toggleReady}
                className={`text-xs font-semibold rounded-xl px-4 py-2 flex items-center gap-1.5 transition-all cursor-pointer ${
                  amIReady
                    ? 'bg-accent-green/15 text-accent-green border border-accent-green/40 hover:bg-accent-green/25'
                    : 'bg-white text-black hover:bg-white/90'
                }`}
              >
                {amIReady ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Ready
                  </>
                ) : (
                  'Mark Ready'
                )}
              </button>
            )}

            {isHost && (
              <button
                type="button"
                onClick={triggerStartCountdown}
                disabled={!canSnap}
                className="bg-white text-black hover:bg-white/90 disabled:bg-surface-2 disabled:text-ink-subtle disabled:border disabled:border-hairline font-semibold text-xs rounded-xl px-4 py-2 flex items-center gap-2 transition-all cursor-pointer shadow-[0_4px_20px_rgba(255,255,255,0.12)] disabled:shadow-none"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>
                  {isSolo ? 'Snap Solo' : allPeersReady ? 'Snap Photo' : 'Waiting for Ready'}
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col justify-between gap-6">
        {/* Live Viewfinder Stage */}
        <section className="flex-1 flex flex-col items-center justify-center">
          <CameraGrid
            localStream={localStream}
            localUsername={username}
            peers={peers}
            participants={participants}
            myPeerId={myPeerId}
            selectedFilter={selectedFilter}
          />

          {/* Subtle Status Micro-Copy */}
          <div className="mt-3 text-center">
            {isHost ? (
              isSolo ? (
                <p className="text-[11px] text-ink-subtle">
                  Solo mode active — share the invite link anytime or snap a solo shot now.
                </p>
              ) : allPeersReady ? (
                <p className="text-[11px] text-accent-green font-medium">
                  Everyone is ready — hit Snap Photo to start the 3s countdown.
                </p>
              ) : (
                <p className="text-[11px] text-accent-yellow">
                  Waiting for all guests to click Mark Ready...
                </p>
              )
            ) : (
              <p className="text-[11px] text-ink-subtle">
                {amIReady
                  ? 'You are ready! Waiting for the host to start the countdown.'
                  : 'Click Mark Ready when you are in frame.'}
              </p>
            )}
          </div>
        </section>

        {/* Studio Control Dock */}
        <section className="w-full max-w-5xl mx-auto space-y-3.5">
          <FilterSelector
            selectedFilter={selectedFilter}
            onSelect={handleFilterChange}
            isHost={isHost}
          />
          <TemplateSelector
            selectedTemplate={selectedTemplate}
            onSelect={setSelectedTemplate}
          />
        </section>
      </main>

      {/* Synchronized Countdown Layer */}
      <Countdown active={countdownActive} onComplete={captureAndSubmitFrame} />

      {/* Frame Collection Overlay */}
      {waitingForOthers && (
        <div className="fixed inset-0 z-40 bg-canvas/85 backdrop-blur-xl flex flex-col items-center justify-center p-4">
          <div className="w-10 h-10 border-2 border-t-accent-cyan border-white/10 rounded-full animate-spin mb-4" />
          <h3 className="text-base font-semibold text-ink flex items-center gap-2">
            Developing photo strip
            <Sparkles className="w-4 h-4 text-accent-cyan animate-pulse" />
          </h3>
          <p className="text-xs text-ink-muted mt-1">
            Collecting synchronized frames from the room...
          </p>
        </div>
      )}

      {/* Final Composite Preview Modal */}
      <Preview
        imageUrl={previewUrl}
        onRetake={triggerRetake}
        onClose={() => setPreviewUrl(null)}
        roomCode={roomId}
        selectedTemplate={selectedTemplate}
        onSelectTemplate={setSelectedTemplate}
      />
    </div>
  );
}
