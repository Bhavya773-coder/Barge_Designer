import { Plus, X } from 'lucide-react';
import type { BargeSpecs, MooringPoint } from '@/engine/types';

interface Props {
  specs: BargeSpecs;
  onChange: (specs: Partial<BargeSpecs>) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

const mooringTypes: MooringPoint['type'][] = ['bollard', 'bitt', 'chock', 'smit_bracket'];

let mooringCounter = 10;

export default function MooringSection({ specs, onChange, isExpanded, onToggle }: Props) {
  const addMooring = () => {
    const newMp: MooringPoint = {
      id: `M${mooringCounter++}`,
      x: specs.loa / 2,
      y: 0,
      type: 'bollard',
    };
    onChange({ mooringGear: [...specs.mooringGear, newMp] });
  };

  const removeMooring = (index: number) => {
    onChange({ mooringGear: specs.mooringGear.filter((_, i) => i !== index) });
  };

  const updateMooring = (index: number, field: keyof MooringPoint, value: string | number) => {
    const updated = specs.mooringGear.map((mp, i) => i === index ? { ...mp, [field]: value } : mp);
    onChange({ mooringGear: updated });
  };

  return (
    <div style={{ borderBottom: '1px solid #1E293B' }}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-2.5 transition-colors hover:bg-[#1E2A3A]"
        style={{ backgroundColor: isExpanded ? '#1A2332' : 'transparent' }}
      >
        <div className="flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#00D4FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/><path d="M12 8v8"/><path d="M8 12h8"/>
          </svg>
          <span className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>Mooring &amp; Towing</span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-full font-mono"
            style={{ backgroundColor: 'rgba(0,212,255,0.12)', color: '#00D4FF' }}
          >
            {specs.mooringGear.length}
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
            <span className="text-xs font-medium" style={{ color: '#94A3B8' }}>Mooring Gear</span>
            <button
              onClick={addMooring}
              className="flex items-center gap-1 text-[11px] px-2 py-1 rounded transition-colors"
              style={{ color: '#00D4FF', border: '1px solid #00D4FF', backgroundColor: 'transparent' }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(0,212,255,0.08)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              <Plus size={10} /> Add Point
            </button>
          </div>

          {specs.mooringGear.length === 0 && (
            <p className="text-[11px] italic py-2" style={{ color: '#64748B' }}>No mooring gear defined</p>
          )}

          {specs.mooringGear.map((mp, i) => (
            <div key={mp.id} className="flex items-center gap-1.5 mb-1.5">
              <span className="text-[10px] font-mono w-6" style={{ color: '#64748B' }}>{mp.id}</span>
              <select
                value={mp.type}
                onChange={(e) => updateMooring(i, 'type', e.target.value as MooringPoint['type'])}
                className="h-7 px-1 rounded text-[11px] font-mono outline-none"
                style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
              >
                {mooringTypes.map((t) => (
                  <option key={t} value={t}>{t.replace('_', ' ')}</option>
                ))}
              </select>
              <input
                type="number" value={mp.x} onChange={(e) => updateMooring(i, 'x', parseFloat(e.target.value) || 0)}
                placeholder="X" className="flex-1 h-7 px-1.5 rounded text-[11px] font-mono outline-none"
                style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
              />
              <input
                type="number" value={mp.y} onChange={(e) => updateMooring(i, 'y', parseFloat(e.target.value) || 0)}
                placeholder="Y" className="flex-1 h-7 px-1.5 rounded text-[11px] font-mono outline-none"
                style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
              />
              <button
                onClick={() => removeMooring(i)}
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
