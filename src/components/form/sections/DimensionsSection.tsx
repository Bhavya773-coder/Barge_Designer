import { useState } from 'react';
import { Ruler } from 'lucide-react';
import type { BargeSpecs } from '@/engine/types';

interface Props {
  specs: BargeSpecs;
  onChange: (specs: Partial<BargeSpecs>) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

export default function DimensionsSection({ specs, onChange, isExpanded, onToggle }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (field: string, value: number): string => {
    if (value <= 0) return 'Must be greater than 0';
    if (field === 'loa' && value > 300) return 'Maximum 300m';
    if (field === 'beam' && value > specs.loa) return 'Cannot exceed LOA';
    if (field === 'depth' && value > specs.beam) return 'Cannot exceed Beam';
    if (field === 'draft' && value >= specs.depth) return 'Must be less than Depth';
    return '';
  };

  const handleChange = (field: keyof BargeSpecs, value: number) => {
    const err = validate(field, value);
    setErrors((prev) => ({ ...prev, [field]: err }));
    onChange({ [field]: value });
  };

  const fields = [
    { key: 'loa' as const, label: 'Length Overall (LOA)', unit: 'm', step: 0.1 },
    { key: 'beam' as const, label: 'Beam (B)', unit: 'm', step: 0.1 },
    { key: 'depth' as const, label: 'Depth (D)', unit: 'm', step: 0.1 },
    { key: 'draft' as const, label: 'Draft (d)', unit: 'm', step: 0.1 },
  ];

  const filledCount = [specs.loa, specs.beam, specs.depth, specs.draft].filter((v) => v > 0).length;
  const freeboard = specs.depth - specs.draft;

  return (
    <div style={{ borderBottom: '1px solid #1E293B' }}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-2.5 transition-colors hover:bg-[#1E2A3A]"
        style={{ backgroundColor: isExpanded ? '#1A2332' : 'transparent' }}
      >
        <div className="flex items-center gap-2">
          <Ruler size={14} style={{ color: '#00D4FF' }} />
          <span className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>Hull Dimensions</span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-full font-mono"
            style={{ backgroundColor: 'rgba(0,212,255,0.12)', color: '#00D4FF' }}
          >
            {filledCount}/4
          </span>
        </div>
        <svg
          width="12" height="12" viewBox="0 0 12 12"
          style={{
            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s',
            color: '#64748B',
          }}
        >
          <path d="M3 5L6 8L9 5" stroke="currentColor" strokeWidth="1.2" fill="none" />
        </svg>
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 pt-1" style={{ backgroundColor: '#111827' }}>
          <div className="grid grid-cols-2 gap-3">
            {fields.map((f) => (
              <div key={f.key}>
                <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>
                  {f.label}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={specs[f.key] || ''}
                    onChange={(e) => handleChange(f.key, parseFloat(e.target.value) || 0)}
                    step={f.step}
                    min={0}
                    className="w-full h-9 px-2.5 rounded text-sm font-mono outline-none transition-all duration-200"
                    style={{
                      backgroundColor: '#1A2332',
                      border: `1px solid ${errors[f.key] ? '#EF4444' : '#334155'}`,
                      color: '#F1F5F9',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = errors[f.key] ? '#EF4444' : '#00D4FF';
                      e.currentTarget.style.boxShadow = errors[f.key]
                        ? '0 0 0 2px rgba(239,68,68,0.15)'
                        : '0 0 0 2px rgba(0,212,255,0.15)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = errors[f.key] ? '#EF4444' : '#334155';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono" style={{ color: '#00D4FF' }}>
                    {f.unit}
                  </span>
                </div>
                {errors[f.key] && (
                  <span className="text-[10px] mt-0.5 block" style={{ color: '#EF4444' }}>{errors[f.key]}</span>
                )}
              </div>
            ))}
          </div>
          {/* Freeboard display */}
          <div className="mt-3 flex items-center gap-2 px-2 py-1.5 rounded" style={{ backgroundColor: '#1A2332' }}>
            <span className="text-xs" style={{ color: '#64748B' }}>Freeboard (FB = D - d):</span>
            <span className="text-sm font-mono font-medium" style={{ color: '#00D4FF' }}>
              {freeboard.toFixed(2)} m
            </span>
          </div>
          {/* Ratio displays */}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div className="px-2 py-1 rounded text-xs" style={{ backgroundColor: '#1A2332' }}>
              <span style={{ color: '#64748B' }}>L/B: </span>
              <span className="font-mono" style={{ color: '#00D4FF' }}>
                {specs.beam > 0 ? (specs.loa / specs.beam).toFixed(2) : '0.00'}
              </span>
            </div>
            <div className="px-2 py-1 rounded text-xs" style={{ backgroundColor: '#1A2332' }}>
              <span style={{ color: '#64748B' }}>B/D: </span>
              <span className="font-mono" style={{ color: '#00D4FF' }}>
                {specs.depth > 0 ? (specs.beam / specs.depth).toFixed(2) : '0.00'}
              </span>
            </div>
          </div>
          <p className="mt-2 text-[11px]" style={{ color: '#64748B' }}>
            LOA = total length bow to stern. Draft must be less than Depth. Typical L/B is 4–7, B/D is 2–4.
          </p>
        </div>
      )}
    </div>
  );
}
