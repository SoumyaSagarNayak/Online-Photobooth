import React, { useEffect, useRef } from 'react';

export default function CameraTile({ stream, username, isLocal, isHost, isReady, selectedFilter = 'normal' }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  // CSS Filter rules for real-time GPU preview
  const getFilterStyle = (filter) => {
    switch (filter) {
      case 'vintage':
        return { filter: 'sepia(35%) contrast(85%) saturate(115%) brightness(105%)' };
      case 'grayscale':
        return { filter: 'grayscale(100%) contrast(125%)' };
      case 'sepia':
        return { filter: 'sepia(100%) contrast(90%) brightness(95%)' };
      case 'grainy-film':
        return { filter: 'saturate(75%) contrast(95%)' };
      case 'cool-blue':
        return { filter: 'brightness(110%) saturate(110%)' };
      default:
        return { filter: 'none' };
    }
  };

  return (
    <div className="relative aspect-video bg-surface-2 border border-hairline rounded-lg overflow-hidden group shadow-lg">
      {/* Video Element */}
      {stream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted // Audio always muted per prompt ("No microphone. Only video.")
          style={getFilterStyle(selectedFilter)}
          className={`w-full h-full object-cover ${isLocal ? 'mirror-video' : ''}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-ink-subtle">
          <div className="w-10 h-10 border-4 border-t-accent-cyan border-hairline rounded-full animate-spin mb-2" />
          <span className="text-xs">Connecting Stream...</span>
        </div>
      )}

      {/* Real-time Blending Color Overlays to match compiled canvas styling */}
      {stream && selectedFilter === 'vintage' && (
        <div className="absolute inset-0 bg-[rgba(230,160,80,0.06)] pointer-events-none mix-blend-multiply" />
      )}
      {stream && selectedFilter === 'cool-blue' && (
        <div className="absolute inset-0 bg-accent-blue/10 pointer-events-none mix-blend-color" />
      )}

      {/* User tag & Ready State Overlay */}
      <div className="absolute bottom-3 left-3 right-3 bg-canvas/80 backdrop-blur-sm border border-hairline rounded px-2.5 py-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isLocal ? 'bg-accent-cyan' : 'bg-accent-green'} animate-pulse`} />
          <span className="text-xs font-semibold text-ink">
            {username} {isLocal ? '(You)' : ''}
          </span>
        </div>

        {/* Ready Badge Status */}
        <div className="flex gap-1.5">
          {isHost ? (
            <span className="bg-accent-purple/20 text-accent-purple border border-accent-purple/35 text-[10px] font-bold uppercase tracking-wider rounded px-1.5 py-0.5">
              Host
            </span>
          ) : isReady ? (
            <span className="bg-accent-green/20 text-accent-green border border-accent-green/35 text-[10px] font-bold uppercase tracking-wider rounded px-1.5 py-0.5 flex items-center gap-1">
              ✓ Ready
            </span>
          ) : (
            <span className="bg-surface-3 text-ink-muted border border-hairline text-[10px] font-bold uppercase tracking-wider rounded px-1.5 py-0.5">
              Waiting...
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
