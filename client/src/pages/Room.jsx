import React, { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { Camera, Copy, Check, Users, ArrowLeft, Play, Sparkles } from 'lucide-react';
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
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  // 3. Media & Connection State
  const [localStream, setLocalStream] = useState(null);
  const [myPeerId, setMyPeerId] = useState(null);
  const [peers, setPeers] = useState([]); // List of { peerId, username, stream, call }

  // References to keep state access fresh in async event callbacks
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

  // Keep filter ref updated to avoid stale async closures during capture
  useEffect(() => {
    selectedFilterRef.current = selectedFilter;
  }, [selectedFilter]);

  const handleFilterChange = (filterName) => {
    setSelectedFilter(filterName);
    socket.emit('filter-change', { roomId, filter: filterName });
  };

  // Derived state for hosts and ready statuses
  const isHost = participants.length > 0 && participants[0].peerId === myPeerId;
  const myParticipantInfo = participants.find(p => p.peerId === myPeerId);
  const amIReady = myParticipantInfo ? myParticipantInfo.isReady : false;
  // All other participants are ready (only applies if there's someone else in the room)
  const allPeersReady = participants.length > 1 && participants.slice(1).every(p => p.isReady);

  const toggleReady = () => {
    socket.emit('toggle-ready');
  };

  // Keep references updated
  useEffect(() => { participantsRef.current = participants; }, [participants]);
  useEffect(() => { localStreamRef.current = localStream; }, [localStream]);
  useEffect(() => { peersRef.current = peers; }, [peers]);

  // Capture name from direct URL entry
  const handleNameSubmit = (e) => {
    e.preventDefault();
    if (!inputName.trim()) return;
    const name = inputName.trim();
    setUsername(name);
    sessionStorage.setItem('username', name);
    setShowNameModal(false);
  };

  // Main Room initialization effect (runs once username is set)
  useEffect(() => {
    if (!username) return;

    let peerObj = null;
    let localMediaStream = null;

    async function setupRoom() {
      try {
        // A. Request Camera access
        localMediaStream = await getCameraStream();
        setLocalStream(localMediaStream);

        // B. Initialize PeerJS client
        peerObj = await initPeer();
        peerInstanceRef.current = peerObj;
        setMyPeerId(peerObj.id);

        // C. Connect to Socket.io backend
        if (!socket.connected) {
          socket.connect();
        }

        // D. Join room on Socket.io
        socket.emit('join-room', {
          roomId,
          peerId: peerObj.id,
          username
        });

        // E. Configure PeerJS listeners (answering incoming calls)
        peerObj.on('call', (call) => {
          console.log(`Receiving call from remote peer: ${call.peer}`);
          
          // Answer call with local stream
          call.answer(localMediaStream);

          call.on('stream', (remoteStream) => {
            console.log(`Received stream from call with: ${call.peer}`);
            addOrUpdatePeerStream(call.peer, remoteStream, call);
          });

          call.on('close', () => {
            console.log(`Call closed by peer: ${call.peer}`);
            removePeerStream(call.peer);
          });
        });

        // F. Configure Socket.io listeners
        socket.on('room-users', ({ maxParticipants: limit, users }) => {
          setParticipants(users);
          setMaxParticipants(limit);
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
        setError('Camera permission denied or server connection failed. Please reload.');
      }
    }

    setupRoom();

    // Cleanup function when leaving Room page
    return () => {
      cleanup();
    };

    function cleanup() {
      console.log("Cleaning up room connections...");
      // Stop local camera
      if (localMediaStream) {
        stopCameraStream(localMediaStream);
      }
      // Disconnect socket
      socket.emit('leave-room');
      socket.off('room-users');
      socket.off('join-error');
      socket.off('countdown-start');
      socket.off('all-images');
      socket.off('retake-triggered');
      socket.off('filter-change');

      // Close all peer calls
      peersRef.current.forEach(p => p.call?.close());

      // Destroy PeerJS instance
      if (peerObj) {
        peerObj.destroy();
      }
    }
  }, [roomId, username]);

  // Peer stream management helper
  const addOrUpdatePeerStream = (peerId, stream, call) => {
    setPeers((prev) => {
      const exists = prev.some(p => p.peerId === peerId);
      if (exists) {
        return prev.map(p => p.peerId === peerId ? { ...p, stream, call } : p);
      }
      const participant = participantsRef.current.find(p => p.peerId === peerId);
      const name = participant ? participant.username : 'Friend';
      return [...prev, { peerId, username: name, stream, call }];
    });
  };

  const removePeerStream = (peerId) => {
    setPeers((prev) => prev.filter(p => p.peerId !== peerId));
  };

  // Synchronize outbound WebRTC calls based on participants list
  useEffect(() => {
    if (!myPeerId || !localStream || !peerInstanceRef.current) return;

    participants.forEach((part) => {
      // Skip self
      if (part.peerId === myPeerId) return;

      // Check if we already have this peer connection
      const alreadyConnected = peers.some(p => p.peerId === part.peerId);
      if (alreadyConnected) return;

      // Lexicographical ordering logic to avoid duplicate call creation
      if (myPeerId < part.peerId) {
        console.log(`Initiating outbound WebRTC call to: ${part.username} (${part.peerId})`);
        
        const call = peerInstanceRef.current.call(part.peerId, localStream);
        if (!call) {
          console.warn(`Outbound WebRTC call failed to initialize for peer: ${part.peerId}`);
          return;
        }
        
        // Temporarily put peer in list with null stream to prevent calling again
        setPeers(prev => [...prev, { peerId: part.peerId, username: part.username, stream: null, call }]);

        call.on('stream', (remoteStream) => {
          console.log(`Received stream from outbound call with: ${part.peerId}`);
          addOrUpdatePeerStream(part.peerId, remoteStream, call);
        });

        call.on('error', (err) => {
          console.error(`Call error with ${part.peerId}:`, err);
          removePeerStream(part.peerId);
        });

        call.on('close', () => {
          removePeerStream(part.peerId);
        });
      }
    });

    // Clean up peer objects that left the room list
    const currentParticipantPeerIds = participants.map(p => p.peerId);
    setPeers(prev => {
      prev.forEach(p => {
        if (!currentParticipantPeerIds.includes(p.peerId) && p.peerId !== myPeerId) {
          p.call?.close();
        }
      });
      return prev.filter(p => currentParticipantPeerIds.includes(p.peerId));
    });

  }, [participants, myPeerId, localStream]);

  // Synchronize final canvas compilation when all submissions arrive
  useEffect(() => {
    if (allSubmissions.length > 0) {
      async function compileCanvas() {
        try {
          const combinedPng = await generateCombinedImage(allSubmissions, selectedTemplate, roomId);
          setPreviewUrl(combinedPng);
        } catch (e) {
          console.error("Canvas compilation error:", e);
        }
      }
      compileCanvas();
    }
  }, [allSubmissions, selectedTemplate, roomId]);

  // Copy Room Link to clipboard
  const copyRoomLink = () => {
    const link = window.location.href;
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Starts the synchronized countdown for all users
  const triggerStartCountdown = () => {
    socket.emit('start-countdown');
  };

  // Captures local video frame, mirrors it, and submits it to server
  const captureAndSubmitFrame = async () => {
    if (!localStreamRef.current) return;
    
    setWaitingForOthers(true);

    try {
      // Create hidden video element to capture the frame safely
      const video = document.createElement('video');
      video.srcObject = localStreamRef.current;
      video.muted = true;
      video.playsInline = true;
      
      // Wait for metadata to resolve
      video.onloadedmetadata = () => {
        video.play().then(() => {
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 480;
          const ctx = canvas.getContext('2d');
          
          // Mirror the captured image to match what they see on screen
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          
          // Apply the room-wide synchronized filter to the raw frame
          applyFilter(canvas, selectedFilterRef.current);
          
          const base64Image = canvas.toDataURL('image/png');
          
          // Send frame to Socket.io server
          socket.emit('submit-image', { image: base64Image });
          console.log("Local camera frame captured and submitted to server.");

          // Cleanup temporary video tag
          video.srcObject = null;
        });
      };
    } catch (e) {
      console.error("Local capture failed:", e);
      setWaitingForOthers(false);
    }
  };

  // Trigger retake across everyone in the room
  const triggerRetake = () => {
    socket.emit('retake');
  };

  // If user opened page directly, prompt for username first
  if (showNameModal) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-surface-1 border border-hairline rounded-xl p-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-accent-cyan" />
          <h2 className="text-xl font-bold mb-2">Join Photo Booth Room</h2>
          <p className="text-sm text-ink-subtle mb-6">Enter your display name to start taking photos in room <span className="text-accent-cyan font-bold">{roomId}</span>.</p>
          <form onSubmit={handleNameSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="e.g. Charlie"
              value={inputName}
              onChange={(e) => setInputName(e.target.value)}
              className="w-full bg-surface-2 border border-hairline rounded-md px-4 py-2.5 text-ink placeholder-ink-subtle focus:outline-none focus:border-accent-cyan"
              required
              autoFocus
            />
            <button
              type="submit"
              className="w-full bg-ink text-canvas hover:bg-ink-muted font-semibold text-sm rounded-md py-2.5 cursor-pointer transition-colors"
            >
              Enter Booth
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-surface-1 border border-hairline rounded-xl p-8 relative overflow-hidden text-center shadow-2xl">
          <div className="absolute top-0 left-0 right-0 h-1 bg-accent-red" />
          <h2 className="text-xl font-bold mb-2 text-ink">Cannot Join Room</h2>
          <p className="text-sm text-ink-subtle mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="w-full bg-surface-2 border border-hairline hover:bg-surface-3 text-ink font-semibold text-sm rounded-md py-2.5 cursor-pointer transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col p-4 md:p-6 scrollbar">
      
      {/* 1. Header Navigation */}
      <div className="w-full max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-hairline pb-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="p-2 hover:bg-surface-2 rounded-md border border-hairline text-ink-muted hover:text-ink cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-ink flex items-center gap-2">
              Room: <span className="text-accent-cyan">{roomId}</span>
            </h1>
            <div className="flex items-center gap-2 text-xs text-ink-subtle mt-0.5">
              <Users className="w-3.5 h-3.5" />
              <span>{participants.length} of {maxParticipants} Connected</span>
            </div>
          </div>
        </div>

        {/* Action Button Row */}
        <div className="flex flex-col items-end gap-1">
          <div className="flex gap-2">
            {/* Copy Link Button */}
            <button
              onClick={copyRoomLink}
              className="bg-surface-2 border border-hairline hover:bg-surface-3 text-ink text-sm font-semibold rounded-md px-4 py-2 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-accent-green" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied URL!' : 'Share Room'}
            </button>

            {/* Ready Toggle Button (For non-hosts) */}
            {!isHost && participants.length > 1 && (
              <button
                onClick={toggleReady}
                className={`text-sm font-semibold rounded-md px-5 py-2 flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  amIReady
                    ? 'bg-accent-green/20 text-accent-green border border-accent-green/30 hover:bg-accent-green/30'
                    : 'bg-surface-2 border border-hairline text-ink hover:bg-surface-3'
                }`}
              >
                {amIReady ? '✓ Ready!' : 'Mark Ready'}
              </button>
            )}

            {/* Trigger Countdown Button (Only visible and active for Host) */}
            {isHost && (
              <button
                onClick={triggerStartCountdown}
                disabled={countdownActive || waitingForOthers || !allPeersReady}
                className="bg-accent-cyan hover:bg-accent-cyan/80 disabled:bg-surface-3 disabled:text-ink-subtle text-canvas font-semibold text-sm rounded-md px-5 py-2 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Start Countdown
              </button>
            )}
          </div>
          
          {/* Helper descriptive text for host countdown status */}
          {isHost && (
            <div className="text-right">
              {participants.length === 1 ? (
                <span className="text-[10px] text-ink-subtle">Waiting for peers to join...</span>
              ) : !allPeersReady ? (
                <span className="text-[10px] text-accent-yellow">Waiting for all participants to be Ready...</span>
              ) : (
                <span className="text-[10px] text-accent-green">Everyone is ready! Ready to snap!</span>
              )}
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="w-full max-w-5xl mx-auto bg-red-950/50 border border-accent-red/30 text-red-200 text-sm rounded-md p-4 mb-6">
          {error}
        </div>
      )}

      {/* 2. Main Live Camera Streams grid */}
      <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col items-center justify-center">
        <CameraGrid
          localStream={localStream}
          localUsername={username}
          peers={peers}
          participants={participants}
          myPeerId={myPeerId}
          selectedFilter={selectedFilter}
        />

        {/* 3. Local Template Selector */}
        <TemplateSelector
          selectedTemplate={selectedTemplate}
          onSelect={setSelectedTemplate}
        />

        {/* 4. Synced Room Filter Selector */}
        <FilterSelector
          selectedFilter={selectedFilter}
          onSelect={handleFilterChange}
          isHost={isHost}
        />
      </div>

      {/* Synchronized Countdown Layer */}
      <Countdown
        active={countdownActive}
        onComplete={captureAndSubmitFrame}
      />

      {/* Loading frame collection backdrop */}
      {waitingForOthers && (
        <div className="fixed inset-0 z-40 bg-canvas/80 backdrop-blur-md flex flex-col items-center justify-center">
          <div className="w-12 h-12 border-4 border-t-accent-cyan border-hairline rounded-full animate-spin mb-4" />
          <h3 className="text-lg font-bold text-ink flex items-center gap-2">
            Collecting photos... <Sparkles className="w-4 h-4 text-accent-cyan animate-pulse" />
          </h3>
          <p className="text-sm text-ink-subtle mt-1">Waiting for other participants to upload their frames.</p>
        </div>
      )}

      {/* Final Composite Preview Modal */}
      <Preview
        imageUrl={previewUrl}
        onRetake={triggerRetake}
        onClose={() => setPreviewUrl(null)}
        roomCode={roomId}
      />
    </div>
  );
}
