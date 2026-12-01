import { useEffect, useRef } from 'react';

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
    <div className="relative aspect-video bg-surface-1 border border-hairline rounded-2xl overflow-hidden group shadow-[0_12px_40px_rgba(0,0,0,0.45)] transition-all duration-300 hover:border-white/20">
      {/* Video Element */}
      {stream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={getFilterStyle(selectedFilter)}
          className={`w-full h-full object-cover transition-[filter] duration-300 ${isLocal ? 'mirror-video' : ''}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-ink-subtle bg-surface-1">
          <div className="w-8 h-8 border-2 border-t-accent-cyan border-white/10 rounded-full animate-spin mb-2.5" />
          <span className="text-xs font-medium tracking-wide">Connecting stream...</span>
        </div>
      )}

      {/* Subtle Viewfinder Corner Brackets */}
      <div className="absolute inset-3 pointer-events-none opacity-0 group-hover:opacity-40 transition-opacity duration-300">
        <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-white/60 rounded-tl-sm" />
        <div className="absolute top-0 right-0 w-3 h-3 border-t border-r border-white/60 rounded-tr-sm" />
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-white/60 rounded-bl-sm" />
        <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-white/60 rounded-br-sm" />
      </div>

      {/* Real-time Blending Color Overlays to match compiled canvas styling */}
      {stream && selectedFilter === 'vintage' && (
        <div className="absolute inset-0 bg-[rgba(230,160,80,0.06)] pointer-events-none mix-blend-multiply" />
      )}
      {stream && selectedFilter === 'cool-blue' && (
        <div className="absolute inset-0 bg-accent-blue/10 pointer-events-none mix-blend-color" />
      )}

      {/* Top-Right Status Badge */}
      <div className="absolute top-3 right-3">
        {isHost ? (
          <span className="inline-flex items-center gap-1.5 bg-canvas/70 backdrop-blur-md text-accent-purple border border-accent-purple/30 text-[10px] font-semibold uppercase tracking-wider rounded-full px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-purple" />
            Host
          </span>
        ) : isReady ? (
          <span className="inline-flex items-center gap-1.5 bg-canvas/70 backdrop-blur-md text-accent-green border border-accent-green/30 text-[10px] font-semibold uppercase tracking-wider rounded-full px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-green" />
            Ready
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 bg-canvas/70 backdrop-blur-md text-ink-muted border border-hairline text-[10px] font-semibold uppercase tracking-wider rounded-full px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-ink-subtle" />
            Waiting
          </span>
        )}
      </div>

      {/* Bottom-Left Name Pill */}
      <div className="absolute bottom-3 left-3 bg-canvas/70 backdrop-blur-md border border-hairline rounded-full px-3 py-1 flex items-center gap-2">
        <span className={`w-1.5 h-1.5 rounded-full ${isLocal ? 'bg-accent-cyan' : 'bg-accent-green'}`} />
        <span className="text-xs font-medium text-ink tracking-tight">
          {username} {isLocal && <span className="text-ink-subtle font-normal">(You)</span>}
        </span>
      </div>
    </div>
  );
}
