import { Download, RefreshCw, X } from 'lucide-react';
import { TEMPLATES } from '../utils/canvas';

export default function Preview({
  imageUrl,
  onRetake,
  onClose,
  roomCode,
  selectedTemplate,
  onSelectTemplate,
}) {
  if (!imageUrl) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `snapbooth-${roomCode || 'room'}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-40 bg-canvas/90 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-surface-1/95 border border-hairline rounded-2xl p-5 sm:p-7 shadow-[0_32px_80px_rgba(0,0,0,0.85)] flex flex-col items-center relative my-6 animate-fade-up">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-hairline flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="text-center mb-5">
          <span className="inline-block text-[10px] font-mono uppercase tracking-[0.2em] text-accent-cyan mb-1">
            Print Ready
          </span>
          <h2 className="text-xl font-bold tracking-tight text-ink">Your Photo Strip</h2>
        </div>

        {/* Combined Image Display */}
        <div className="w-full bg-canvas/80 border border-hairline-soft rounded-xl p-3 sm:p-4 max-h-[52vh] flex justify-center overflow-y-auto mb-5">
          <img
            src={imageUrl}
            alt="Combined Photo Booth Output"
            className="max-w-full h-auto object-contain rounded-lg shadow-2xl"
          />
        </div>

        {/* Quick Template Switcher */}
        {onSelectTemplate && (
          <div className="w-full mb-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Switch Layout
              </span>
              <span className="text-[11px] text-ink-subtle">Instant re-render</span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {TEMPLATES.map((tmpl) => {
                const active = tmpl.id === selectedTemplate;
                return (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => onSelectTemplate(tmpl.id)}
                    className={`shrink-0 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-accent-cyan/15 border-accent-cyan/60 text-accent-cyan'
                        : 'bg-surface-2/60 border-hairline text-ink-muted hover:text-ink'
                    }`}
                  >
                    {tmpl.name.split(' (')[0]}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2.5 w-full">
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 bg-white text-black hover:bg-white/90 font-semibold text-sm rounded-xl py-3 px-5 flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_8px_24px_rgba(255,255,255,0.1)]"
          >
            <Download className="w-4 h-4" />
            Download PNG
          </button>

          <button
            type="button"
            onClick={onRetake}
            className="flex-1 bg-surface-2 border border-hairline text-ink hover:bg-surface-3 font-semibold text-sm rounded-xl py-3 px-5 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Retake Photos
          </button>
        </div>
      </div>
    </div>
  );
}
