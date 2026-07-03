import React from 'react';
import { TEMPLATES } from '../utils/canvas';
import { LayoutGrid } from 'lucide-react';

export default function TemplateSelector({ selectedTemplate, onSelect }) {
  return (
    <div className="w-full max-w-5xl bg-surface-1 border border-hairline rounded-lg p-6 shadow-md mt-6">
      <div className="flex items-center gap-3 border-b border-hairline/60 pb-4 mb-4">
        <LayoutGrid className="w-5 h-5 text-accent-cyan" />
        <h2 className="text-lg font-bold text-ink tracking-tight">
          Select Photo Booth Template
        </h2>
      </div>

      {/* Templates Scroll/Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {TEMPLATES.map((tmpl) => {
          const isSelected = tmpl.id === selectedTemplate;
          
          return (
            <button
              key={tmpl.id}
              onClick={() => onSelect(tmpl.id)}
              className={`flex flex-col items-center justify-between p-3 rounded-md border text-center transition-all cursor-pointer ${
                isSelected
                  ? 'bg-surface-2 border-accent-cyan shadow-[0_0_10px_rgba(20,198,203,0.15)] text-ink'
                  : 'bg-surface-1 border-hairline text-ink-muted hover:bg-surface-2 hover:text-ink'
              }`}
            >
              {/* Miniature Layout Representation */}
              <div className="w-full h-16 bg-canvas border border-hairline/50 rounded flex items-center justify-center p-1.5 gap-1 mb-2 overflow-hidden relative">
                {tmpl.isPolaroid ? (
                  // Mini Polaroid Layout
                  <div className="flex gap-1 items-center justify-center w-full h-full">
                    <div className="w-7 h-10 bg-white border border-black/10 rounded-sm flex flex-col p-[2px]">
                      <div className="bg-surface-3 flex-1" />
                      <div className="h-2" />
                    </div>
                    <div className="w-7 h-10 bg-white border border-black/10 rounded-sm flex flex-col p-[2px]">
                      <div className="bg-surface-3 flex-1" />
                      <div className="h-2" />
                    </div>
                  </div>
                ) : tmpl.id.includes("strip") ? (
                  // Mini Strip layouts
                  <div className="flex flex-col gap-0.5 justify-center items-center h-full w-8 bg-white p-0.5 border border-black/10">
                    {tmpl.slots.map((_, i) => (
                      <div key={i} className="bg-surface-3 w-full flex-1" />
                    ))}
                    <div className="h-1" />
                  </div>
                ) : tmpl.id === "grid-2x2" ? (
                  // Mini 2x2 Grid
                  <div className="grid grid-cols-2 gap-0.5 w-12 h-12 bg-white p-0.5 border border-black/10">
                    <div className="bg-surface-3" />
                    <div className="bg-surface-3" />
                    <div className="bg-surface-3" />
                    <div className="bg-surface-3" />
                  </div>
                ) : tmpl.id.includes("horizontal") ? (
                  // Mini Horizontal Strip
                  <div className="flex gap-0.5 justify-center items-center w-20 h-8 bg-white p-0.5 border border-black/10">
                    {tmpl.slots.map((_, i) => (
                      <div key={i} className="bg-surface-3 h-full flex-1" />
                    ))}
                  </div>
                ) : tmpl.id === "split-feature" ? (
                  // Mini Split Feature layout
                  <div className="flex gap-0.5 w-16 h-10 p-0.5 bg-surface-1 border border-hairline">
                    <div className="bg-surface-3 flex-1" />
                    <div className="flex flex-col gap-0.5 w-6">
                      <div className="bg-surface-3 h-2" />
                      <div className="bg-surface-3 h-2" />
                      <div className="bg-surface-3 h-2" />
                    </div>
                  </div>
                ) : (
                  // Spotlight Mini Layout
                  <div className="flex flex-col gap-0.5 w-12 h-10 p-0.5 bg-surface-1 border border-hairline">
                    <div className="bg-surface-3 h-4" />
                    <div className="flex gap-0.5 h-4">
                      <div className="bg-surface-3 flex-1" />
                      <div className="bg-surface-3 flex-1" />
                    </div>
                  </div>
                )}
              </div>

              {/* Template Label */}
              <span className="text-xs font-semibold leading-tight line-clamp-1 block">
                {tmpl.name.split(" (")[0]}
              </span>
              <span className="text-[10px] text-ink-subtle mt-0.5 block">
                {tmpl.slots.length} Photos
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
