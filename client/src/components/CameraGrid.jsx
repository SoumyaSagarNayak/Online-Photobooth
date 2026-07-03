import React from 'react';
import CameraTile from './CameraTile';

export default function CameraGrid({ localStream, localUsername, peers, participants = [], myPeerId, selectedFilter = 'normal' }) {
  const totalStreams = (localStream ? 1 : 0) + peers.length;

  // Determine grid column layout based on number of streams
  let gridLayoutClass = "grid-cols-1";
  if (totalStreams === 2) {
    gridLayoutClass = "grid-cols-1 md:grid-cols-2";
  } else if (totalStreams === 3) {
    gridLayoutClass = "grid-cols-1 md:grid-cols-3";
  } else if (totalStreams >= 4) {
    gridLayoutClass = "grid-cols-1 md:grid-cols-2";
  }

  // Look up ready and host status from participants list
  const getParticipantStatus = (peerId) => {
    const part = participants.find(p => p.peerId === peerId);
    if (!part) return { isHost: false, isReady: false };
    
    // The first participant in the array is the room creator/host
    const isHost = participants[0]?.peerId === peerId;
    return { isHost, isReady: part.isReady };
  };

  const localStatus = getParticipantStatus(myPeerId);

  return (
    <div className={`grid gap-4 w-full max-w-5xl ${gridLayoutClass}`}>
      {/* 1. Local Camera Tile */}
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

      {/* 2. Remote Camera Tiles */}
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

      {/* Placeholder for empty slots based on room capacity */}
      {totalStreams === 0 && (
        <div className="aspect-video bg-surface-2 border-2 border-dashed border-hairline rounded-lg flex items-center justify-center text-ink-subtle">
          Waiting for cameras...
        </div>
      )}
    </div>
  );
}
