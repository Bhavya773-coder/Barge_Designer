import { Layers, Plus, X } from 'lucide-react';
import type { BargeSpecs, Manhole, Hatch } from '@/engine/types';

interface Props {
  specs: BargeSpecs;
  onChange: (specs: Partial<BargeSpecs>) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

// Use timestamp-based IDs to avoid module-level mutable counters

export default function DeckFeaturesSection({ specs, onChange, isExpanded, onToggle }: Props) {
  const addManhole = () => {
    const newMh: Manhole = {
      id: `MH${Date.now()}`,
      x: specs.loa / 2,
      y: 0,
      diameter: 0.6,
    };
    onChange({ manholes: [...specs.manholes, newMh] });
  };

  const removeManhole = (index: number) => {
    onChange({ manholes: specs.manholes.filter((_, i) => i !== index) });
  };

  const updateManhole = (index: number, field: keyof Manhole, value: string | number) => {
    const updated = specs.manholes.map((mh, i) => i === index ? { ...mh, [field]: value } : mh);
    onChange({ manholes: updated });
  };

  const addHatch = () => {
    const newHatch: Hatch = {
      id: `H${Date.now()}`,
      x: specs.loa / 2,
      y: 0,
      width: 3,
      length: 6,
    };
    onChange({ hatches: [...specs.hatches, newHatch] });
  };

  const removeHatch = (index: number) => {
    onChange({ hatches: specs.hatches.filter((_, i) => i !== index) });
  };

  const updateHatch = (index: number, field: keyof Hatch, value: string | number) => {
    const updated = specs.hatches.map((h, i) => i === index ? { ...h, [field]: value } : h);
    onChange({ hatches: updated });
  };

  const filledCount = specs.manholes.length + specs.hatches.length;

  return (
    <div style={{ borderBottom: '1px solid #1E293B' }}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-2.5 transition-colors hover:bg-[#1E2A3A]"
        style={{ backgroundColor: isExpanded ? '#1A2332' : 'transparent' }}
      >
        <div className="flex items-center gap-2">
          <Layers size={14} style={{ color: '#00D4FF' }} />
          <span className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>Deck Features</span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-full font-mono"
            style={{ backgroundColor: 'rgba(0,212,255,0.12)', color: '#00D4FF' }}
          >
            {filledCount} items
          </span>
        </div>
        <svg
          width="12" height="12" viewBox="0 0 12 12"
          style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748B' }}
        >
          <path d="M3 5L6 8L9 5" stroke="currentColor" strokeWidth="1.2" fill="none" />
        </svg>
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 pt-1" style={{ backgroundColor: '#111827' }}>
          {/* Manholes */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium" style={{ color: '#94A3B8' }}>Manholes</span>
              <button
                onClick={addManhole}
                className="flex items-center gap-1 text-[11px] px-2 py-1 rounded transition-colors"
                style={{ color: '#00D4FF', border: '1px solid #00D4FF', backgroundColor: 'transparent' }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(0,212,255,0.08)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                <Plus size={10} /> Add Manhole
              </button>
            </div>
            {specs.manholes.length === 0 && (
              <p className="text-[11px] italic py-2" style={{ color: '#64748B' }}>No manholes defined</p>
            )}
            {specs.manholes.map((mh, i) => (
              <div key={mh.id} className="flex items-center gap-1.5 mb-1.5">
                <span className="text-[10px] font-mono w-8" style={{ color: '#64748B' }}>{mh.id}</span>
                <input
                  type="number" value={mh.x} onChange={(e) => updateManhole(i, 'x', parseFloat(e.target.value) || 0)}
                  placeholder="X" className="flex-1 h-7 px-1.5 rounded text-[11px] font-mono outline-none"
                  style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
                />
                <input
                  type="number" value={mh.y} onChange={(e) => updateManhole(i, 'y', parseFloat(e.target.value) || 0)}
                  placeholder="Y" className="flex-1 h-7 px-1.5 rounded text-[11px] font-mono outline-none"
                  style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
                />
                <input
                  type="number" value={mh.diameter} onChange={(e) => updateManhole(i, 'diameter', parseFloat(e.target.value) || 0)}
                  placeholder="Dia" className="w-12 h-7 px-1.5 rounded text-[11px] font-mono outline-none"
                  style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
                />
                <button onClick={() => removeManhole(i)} className="h-7 w-7 flex items-center justify-center rounded text-[#64748B] hover:text-[#EF4444] hover:bg-[#1E2A3A] transition-colors">
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>

          {/* Hatches */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium" style={{ color: '#94A3B8' }}>Hatches</span>
              <button
                onClick={addHatch}
                className="flex items-center gap-1 text-[11px] px-2 py-1 rounded transition-colors"
                style={{ color: '#00D4FF', border: '1px solid #00D4FF', backgroundColor: 'transparent' }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(0,212,255,0.08)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                <Plus size={10} /> Add Hatch
              </button>
            </div>
            {specs.hatches.length === 0 && (
              <p className="text-[11px] italic py-2" style={{ color: '#64748B' }}>No hatches defined</p>
            )}
            {specs.hatches.map((h, i) => (
              <div key={h.id} className="flex items-center gap-1.5 mb-1.5">
                <span className="text-[10px] font-mono w-8" style={{ color: '#64748B' }}>{h.id}</span>
                <input
                  type="number" value={h.x} onChange={(e) => updateHatch(i, 'x', parseFloat(e.target.value) || 0)}
                  placeholder="X" className="flex-1 h-7 px-1.5 rounded text-[11px] font-mono outline-none"
                  style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
                />
                <input
                  type="number" value={h.y} onChange={(e) => updateHatch(i, 'y', parseFloat(e.target.value) || 0)}
                  placeholder="Y" className="flex-1 h-7 px-1.5 rounded text-[11px] font-mono outline-none"
                  style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
                />
                <input
                  type="number" value={h.width} onChange={(e) => updateHatch(i, 'width', parseFloat(e.target.value) || 0)}
                  placeholder="W" className="w-10 h-7 px-1 rounded text-[11px] font-mono outline-none"
                  style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
                />
                <input
                  type="number" value={h.length} onChange={(e) => updateHatch(i, 'length', parseFloat(e.target.value) || 0)}
                  placeholder="L" className="w-10 h-7 px-1 rounded text-[11px] font-mono outline-none"
                  style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
                />
                <button onClick={() => removeHatch(i)} className="h-7 w-7 flex items-center justify-center rounded text-[#64748B] hover:text-[#EF4444] hover:bg-[#1E2A3A] transition-colors">
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
