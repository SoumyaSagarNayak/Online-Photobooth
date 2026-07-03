import React from 'react';
import { Download, RefreshCw, X } from 'lucide-react';

export default function Preview({ imageUrl, onRetake, onClose, roomCode }) {
  if (!imageUrl) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `photobooth-${roomCode || 'room'}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-40 bg-canvas/95 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      {/* Modal Card */}
      <div className="w-full max-w-2xl bg-surface-1 border border-hairline rounded-xl p-6 shadow-2xl flex flex-col items-center relative my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-ink-muted hover:text-ink cursor-pointer transition-colors p-1"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <span className="text-xs font-semibold text-accent-cyan uppercase tracking-wider block">Composition Ready</span>
          <h2 className="text-xl font-bold text-ink">Preview Final Image</h2>
        </div>

        {/* Combined Image Display Container */}
        <div className="bg-canvas border border-hairline rounded-lg p-3 max-h-[60vh] flex justify-center overflow-y-auto w-full mb-6 scrollbar">
          <img
            src={imageUrl}
            alt="Combined Photo Booth Output"
            className="max-w-full h-auto object-contain rounded-md shadow-md"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
          {/* Download Button */}
          <button
            onClick={handleDownload}
            className="flex-1 bg-ink text-canvas hover:bg-ink-muted font-semibold rounded-md py-3 px-6 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Download className="w-5 h-5" />
            Download PNG
          </button>

          {/* Retake Button */}
          <button
            onClick={onRetake}
            className="flex-1 bg-surface-2 border border-hairline text-ink hover:bg-surface-3 font-semibold rounded-md py-3 px-6 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <RefreshCw className="w-5 h-5" />
            Take Another Photo
          </button>
        </div>
      </div>
    </div>
  );
}
