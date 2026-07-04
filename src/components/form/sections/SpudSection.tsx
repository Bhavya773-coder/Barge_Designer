import { ArrowDownToLine, Plus, X } from 'lucide-react';
import type { BargeSpecs, SpudWell } from '@/engine/types';

interface Props {
  specs: BargeSpecs;
  onChange: (specs: Partial<BargeSpecs>) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

let spudCounter = 10;

export default function SpudSection({ specs, onChange, isExpanded, onToggle }: Props) {
  // Only show if spud barge
  if (specs.bargeType !== 'spud') return null;

  const addSpud = () => {
    const newSw: SpudWell = {
      id: `SW${spudCounter++}`,
      x: specs.loa / 2,
      y: 0,
      diameter: 0.6,
    };
    onChange({ spudWells: [...specs.spudWells, newSw] });
  };

  const removeSpud = (index: number) => {
    onChange({ spudWells: specs.spudWells.filter((_, i) => i !== index) });
  };

  const updateSpud = (index: number, field: keyof SpudWell, value: string | number) => {
    const updated = specs.spudWells.map((sw, i) => i === index ? { ...sw, [field]: value } : sw);
    onChange({ spudWells: updated });
  };

  return (
    <div style={{ borderBottom: '1px solid #1E293B' }}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-2.5 transition-colors hover:bg-[#1E2A3A]"
        style={{ backgroundColor: isExpanded ? '#1A2332' : 'transparent' }}
      >
        <div className="flex items-center gap-2">
          <ArrowDownToLine size={14} style={{ color: '#00D4FF' }} />
          <span className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>Spud Wells</span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-full font-mono"
            style={{ backgroundColor: 'rgba(0,212,255,0.12)', color: '#00D4FF' }}
          >
            {specs.spudWells.length}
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
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium" style={{ color: '#94A3B8' }}>Spud Wells</span>
            <button
              onClick={addSpud}
              className="flex items-center gap-1 text-[11px] px-2 py-1 rounded transition-colors"
              style={{ color: '#00D4FF', border: '1px solid #00D4FF', backgroundColor: 'transparent' }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(0,212,255,0.08)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              <Plus size={10} /> Add Spud Well
            </button>
          </div>

          {specs.spudWells.length === 0 && (
            <p className="text-[11px] italic py-2" style={{ color: '#64748B' }}>No spud wells defined</p>
          )}

          {specs.spudWells.map((sw, i) => (
            <div key={sw.id} className="flex items-center gap-1.5 mb-1.5">
              <span className="text-[10px] font-mono w-8" style={{ color: '#64748B' }}>{sw.id}</span>
              <input
                type="number" value={sw.x} onChange={(e) => updateSpud(i, 'x', parseFloat(e.target.value) || 0)}
                placeholder="X (m)" className="flex-1 h-7 px-1.5 rounded text-[11px] font-mono outline-none"
                style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
              />
              <input
                type="number" value={sw.y} onChange={(e) => updateSpud(i, 'y', parseFloat(e.target.value) || 0)}
                placeholder="Y (m)" className="flex-1 h-7 px-1.5 rounded text-[11px] font-mono outline-none"
                style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
              />
              <input
                type="number" value={sw.diameter} onChange={(e) => updateSpud(i, 'diameter', parseFloat(e.target.value) || 0)}
                placeholder="Dia (m)" className="w-14 h-7 px-1 rounded text-[11px] font-mono outline-none"
                style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
              />
              <button
                onClick={() => removeSpud(i)}
                className="h-7 w-7 flex items-center justify-center rounded text-[#64748B] hover:text-[#EF4444] hover:bg-[#1E2A3A] transition-colors"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
