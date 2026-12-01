import CameraTile from './CameraTile';

export default function CameraGrid({ localStream, localUsername, peers, participants = [], myPeerId, selectedFilter = 'normal' }) {
  const totalStreams = (localStream ? 1 : 0) + peers.length;

  // Responsive grid layout based on active stream count
  let gridLayoutClass = 'grid-cols-1 max-w-2xl';
  if (totalStreams === 2) {
    gridLayoutClass = 'grid-cols-1 sm:grid-cols-2 max-w-5xl';
  } else if (totalStreams === 3) {
    gridLayoutClass = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl';
  } else if (totalStreams >= 4) {
    gridLayoutClass = 'grid-cols-1 sm:grid-cols-2 max-w-4xl';
  }

  const getParticipantStatus = (peerId) => {
    const part = participants.find(p => p.peerId === peerId);
    if (!part) return { isHost: false, isReady: false };
    const isHost = participants[0]?.peerId === peerId;
    return { isHost, isReady: part.isReady };
  };

  const localStatus = getParticipantStatus(myPeerId);

  return (
    <div className={`grid gap-3.5 sm:gap-4 w-full mx-auto ${gridLayoutClass}`}>
      {/* Local Camera Tile */}
      {localStream && (
        <CameraTile
          stream={localStream}
          username={localUsername}
          isLocal={true}
          isHost={localStatus.isHost}
          isReady={localStatus.isReady}
          selectedFilter={selectedFilter}
        />
      )}

      {/* Remote Camera Tiles */}
      {peers.map((peer) => {
        const status = getParticipantStatus(peer.peerId);
        return (
          <CameraTile
            key={peer.peerId}
            stream={peer.stream}
            username={peer.username}
            isLocal={false}
            isHost={status.isHost}
            isReady={status.isReady}
            selectedFilter={selectedFilter}
          />
        );
      })}

      {/* Placeholder when initializing */}
      {totalStreams === 0 && (
        <div className="aspect-video bg-surface-1/70 border border-dashed border-hairline rounded-2xl flex flex-col items-center justify-center text-ink-subtle gap-2">
          <div className="w-7 h-7 border-2 border-t-accent-cyan border-white/10 rounded-full animate-spin" />
          <span className="text-xs font-medium">Initializing camera...</span>
        </div>
      )}
    </div>
  );
}
