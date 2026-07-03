import React from 'react';
import { Sparkles, Lock } from 'lucide-react';

const FILTERS = [
  { id: 'normal', name: 'Normal' },
  { id: 'vintage', name: 'Vintage' },
  { id: 'sepia', name: 'Sepia' },
  { id: 'grayscale', name: 'Black & White' },
  { id: 'grainy-film', name: 'Grainy Film' },
  { id: 'cool-blue', name: 'Cool Blue' }
];

export default function FilterSelector({ selectedFilter, onSelect, isHost }) {
  return (
    <div className="w-full max-w-5xl bg-surface-1 border border-hairline rounded-lg p-6 shadow-md mt-6">
      {/* Title Header */}
      <div className="flex items-center justify-between border-b border-hairline/60 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-accent-purple" />
          <h2 className="text-lg font-bold text-ink tracking-tight">
            Photo Filter
          </h2>
        </div>
        {!isHost && (
          <div className="flex items-center gap-1.5 text-xs text-ink-subtle bg-surface-2 border border-hairline rounded px-2.5 py-1">
            <Lock className="w-3.5 h-3.5" />
            <span>Controlled by Host</span>
          </div>
        )}
      </div>

      {/* Filter Selection Controls */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
        {FILTERS.map((filter) => {
          const isSelected = filter.id === selectedFilter;
          
          return (
            <label
              key={filter.id}
              className={`flex items-center justify-center gap-2 p-3 rounded-md border text-sm font-semibold transition-all select-none ${
                isHost ? 'cursor-pointer' : 'cursor-not-allowed opacity-80'
              } ${
                isSelected
                  ? 'bg-surface-2 border-accent-purple shadow-[0_0_10px_rgba(123,66,188,0.15)] text-ink'
                  : 'bg-surface-1 border-hairline text-ink-muted hover:bg-surface-2 hover:text-ink'
              }`}
            >
              <input
                type="radio"
                name="photo-filter"
                value={filter.id}
                checked={isSelected}
                disabled={!isHost}
                onChange={() => isHost && onSelect(filter.id)}
                className="w-4 h-4 text-accent-purple bg-surface-3 border-hairline focus:ring-0 focus:ring-offset-0 accent-accent-purple"
              />
              <span>{filter.name}</span>
            </label>
          );
        })}
      </div>

      {/* Guest Instruction Text */}
      {!isHost && (
        <div className="mt-3 text-xs text-ink-subtle italic text-center">
          The Room Owner (Host) is choosing the active filter. Current filter applied:{" "}
          <span className="text-accent-purple font-bold">
            {FILTERS.find(f => f.id === selectedFilter)?.name || 'Normal'}
          </span>
        </div>
      )}
    </div>
  );
}
