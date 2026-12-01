import { TEMPLATES } from '../utils/canvas';
import { LayoutGrid } from 'lucide-react';

export default function TemplateSelector({ selectedTemplate, onSelect }) {
  return (
    <div className="w-full bg-surface-1/80 backdrop-blur-xl border border-hairline rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2">
          <LayoutGrid className="w-4 h-4 text-accent-cyan" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Print Layout
          </h2>
        </div>
        <span className="text-[11px] text-ink-subtle">Change anytime</span>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
        {TEMPLATES.map((tmpl) => {
          const isSelected = tmpl.id === selectedTemplate;

          return (
            <button
              key={tmpl.id}
              type="button"
              onClick={() => onSelect(tmpl.id)}
              className={`group flex flex-col items-center justify-between p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                isSelected
                  ? 'bg-accent-cyan/10 border-accent-cyan/60 text-ink shadow-[0_0_18px_rgba(34,211,238,0.12)]'
                  : 'bg-surface-2/50 border-hairline text-ink-muted hover:bg-surface-2 hover:text-ink hover:border-white/20'
              }`}
            >
              {/* Miniature Wireframe Preview */}
              <div className="w-full h-14 bg-canvas/80 border border-hairline-soft rounded-lg flex items-center justify-center p-1.5 mb-2 overflow-hidden">
                {tmpl.isPolaroid ? (
                  <div className="flex gap-1 items-center justify-center w-full h-full">
                    <div className="w-6 h-9 bg-white/95 rounded-[2px] flex flex-col p-[2px]">
                      <div className="bg-surface-3 flex-1 rounded-[1px]" />
                      <div className="h-1.5" />
                    </div>
                    <div className="w-6 h-9 bg-white/95 rounded-[2px] flex flex-col p-[2px]">
                      <div className="bg-surface-3 flex-1 rounded-[1px]" />
                      <div className="h-1.5" />
                    </div>
                  </div>
                ) : tmpl.id.includes('strip') ? (
                  <div className="flex flex-col gap-0.5 justify-center items-center h-full w-6 bg-white/95 p-0.5 rounded-[2px]">
                    {tmpl.slots.map((_, i) => (
                      <div key={i} className="bg-surface-3 w-full flex-1 rounded-[1px]" />
                    ))}
                    <div className="h-0.5" />
                  </div>
                ) : tmpl.id === 'grid-2x2' ? (
                  <div className="grid grid-cols-2 gap-0.5 w-10 h-10 bg-white/95 p-0.5 rounded-[2px]">
                    <div className="bg-surface-3 rounded-[1px]" />
                    <div className="bg-surface-3 rounded-[1px]" />
                    <div className="bg-surface-3 rounded-[1px]" />
                    <div className="bg-surface-3 rounded-[1px]" />
                  </div>
                ) : tmpl.id.includes('horizontal') ? (
                  <div className="flex gap-0.5 justify-center items-center w-16 h-6 bg-white/95 p-0.5 rounded-[2px]">
                    {tmpl.slots.map((_, i) => (
                      <div key={i} className="bg-surface-3 h-full flex-1 rounded-[1px]" />
                    ))}
                  </div>
                ) : tmpl.id === 'split-feature' ? (
                  <div className="flex gap-0.5 w-14 h-9 p-0.5 bg-surface-1 border border-hairline rounded-[2px]">
                    <div className="bg-surface-3 flex-1 rounded-[1px]" />
                    <div className="flex flex-col gap-0.5 w-4">
                      <div className="bg-surface-3 flex-1 rounded-[1px]" />
                      <div className="bg-surface-3 flex-1 rounded-[1px]" />
                      <div className="bg-surface-3 flex-1 rounded-[1px]" />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-0.5 w-11 h-9 p-0.5 bg-surface-1 border border-hairline rounded-[2px]">
                    <div className="bg-surface-3 h-3.5 rounded-[1px]" />
                    <div className="flex gap-0.5 flex-1">
                      <div className="bg-surface-3 flex-1 rounded-[1px]" />
                      <div className="bg-surface-3 flex-1 rounded-[1px]" />
                    </div>
                  </div>
                )}
              </div>

              {/* Template Label */}
              <span className="text-[11px] font-semibold leading-tight line-clamp-1">
                {tmpl.name.split(' (')[0]}
              </span>
              <span className="text-[10px] text-ink-subtle mt-0.5">
                {tmpl.slots.length} {tmpl.slots.length === 1 ? 'shot' : 'shots'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
