import { Sparkles, Lock } from 'lucide-react';

const FILTERS = [
  { id: 'normal', name: 'Normal', swatch: 'bg-gradient-to-br from-slate-200 to-slate-400' },
  { id: 'vintage', name: 'Vintage', swatch: 'bg-gradient-to-br from-amber-300 to-orange-500' },
  { id: 'sepia', name: 'Sepia', swatch: 'bg-gradient-to-br from-amber-600 to-stone-800' },
  { id: 'grayscale', name: 'B&W', swatch: 'bg-gradient-to-br from-white via-zinc-500 to-black' },
  { id: 'grainy-film', name: 'Film Grain', swatch: 'bg-gradient-to-br from-stone-400 to-stone-700' },
  { id: 'cool-blue', name: 'Cool Blue', swatch: 'bg-gradient-to-br from-cyan-300 to-blue-600' },
];

export default function FilterSelector({ selectedFilter, onSelect, isHost }) {
  return (
    <div className="w-full bg-surface-1/80 backdrop-blur-xl border border-hairline rounded-2xl p-4 sm:p-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-accent-purple" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Color Filter
          </h2>
        </div>

        {!isHost ? (
          <div className="inline-flex items-center gap-1.5 text-[11px] text-ink-subtle bg-white/[0.04] border border-hairline-soft rounded-full px-2.5 py-0.5">
            <Lock className="w-3 h-3" />
            <span>Host controls</span>
          </div>
        ) : (
          <span className="text-[11px] text-ink-subtle">Synced live to room</span>
        )}
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const isSelected = filter.id === selectedFilter;

          return (
            <button
              key={filter.id}
              type="button"
              disabled={!isHost}
              onClick={() => isHost && onSelect(filter.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition-all select-none ${
                isHost ? 'cursor-pointer' : 'cursor-not-allowed opacity-75'
              } ${
                isSelected
                  ? 'bg-accent-purple/15 border-accent-purple/60 text-ink shadow-[0_0_18px_rgba(167,139,250,0.16)]'
                  : 'bg-surface-2/60 border-hairline text-ink-muted hover:text-ink hover:border-white/20'
              }`}
            >
              <span className={`w-3 h-3 rounded-full ring-1 ring-white/20 ${filter.swatch}`} />
              <span>{filter.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
