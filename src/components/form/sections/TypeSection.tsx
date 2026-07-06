import { Ship } from 'lucide-react';
import type { BargeSpecs } from '@/engine/types';

interface Props {
  specs: BargeSpecs;
  onChange: (specs: Partial<BargeSpecs>) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

const bargeTypeOptions: { value: BargeSpecs['bargeType']; label: string }[] = [
  { value: 'deck', label: 'Deck Barge' },
  { value: 'hopper', label: 'Hopper Barge' },
  { value: 'tank', label: 'Tank Barge' },
  { value: 'split_hopper', label: 'Split Hopper' },
  { value: 'spud', label: 'Spud Barge' },
];

export default function TypeSection({ specs, onChange, isExpanded, onToggle }: Props) {

  const handleChange = (field: keyof BargeSpecs, value: string | number) => {
    onChange({ [field]: value });
  };

  const filledCount = [
    specs.bargeType,
    specs.dwt > 0,
    specs.cargoType,
  ].filter(Boolean).length + (specs.bargeType === 'spud' ? 0 : 0);

  return (
    <div style={{ borderBottom: '1px solid #1E293B' }}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-2.5 transition-colors hover:bg-[#1E2A3A]"
        style={{ backgroundColor: isExpanded ? '#1A2332' : 'transparent' }}
      >
        <div className="flex items-center gap-2">
          <Ship size={14} style={{ color: '#00D4FF' }} />
          <span className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>Barge Type &amp; Cargo</span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-full font-mono"
            style={{ backgroundColor: 'rgba(0,212,255,0.12)', color: '#00D4FF' }}
          >
            {filledCount}/4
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
          {/* Barge Type */}
          <div className="mb-3">
            <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>Barge Type</label>
            <select
              value={specs.bargeType}
              onChange={(e) => handleChange('bargeType', e.target.value as BargeSpecs['bargeType'])}
              className="w-full h-9 px-2.5 rounded text-sm outline-none transition-all duration-200 appearance-none"
              style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
              onFocus={(e) => { e.currentTarget.style.borderColor = '#00D4FF'; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = '#334155'; }}
            >
              {bargeTypeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Self-Propelled / Manned toggle */}
          <div className="mb-3 flex items-center justify-between">
            <div>
              <label className="block text-xs font-medium" style={{ color: '#94A3B8' }}>Self-Propelled / Manned</label>
              <p className="text-[10px]" style={{ color: '#64748B' }}>Adds deckhouse, wheelhouse &amp; engines (tugs/support only)</p>
            </div>
            <button
              type="button"
              onClick={() => onChange({ isSelfPropelled: !specs.isSelfPropelled })}
              className="relative w-10 h-5 rounded-full transition-colors duration-200 shrink-0"
              style={{ backgroundColor: specs.isSelfPropelled ? '#00D4FF' : '#334155' }}
              aria-pressed={specs.isSelfPropelled}
            >
              <span
                className="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform duration-200"
                style={{ transform: specs.isSelfPropelled ? 'translateX(22px)' : 'translateX(2px)' }}
              />
            </button>
          </div>
          <div className="mb-3">
            <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>Cargo Type</label>
            <input
              type="text"
              value={specs.cargoType}
              onChange={(e) => handleChange('cargoType', e.target.value)}
              placeholder="e.g., General Cargo"
              className="w-full h-9 px-2.5 rounded text-sm font-mono outline-none transition-all duration-200"
              style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
              onFocus={(e) => { e.currentTarget.style.borderColor = '#00D4FF'; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = '#334155'; }}
            />
          </div>

          {/* DWT - hidden for spud barges */}
          {specs.bargeType !== 'spud' && (
            <div className="mb-3">
              <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>
                Deadweight Tonnage (DWT)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={specs.dwt || ''}
                  onChange={(e) => handleChange('dwt', parseFloat(e.target.value) || 0)}
                  min={0}
                  className="w-full h-9 px-2.5 rounded text-sm font-mono outline-none transition-all duration-200"
                  style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#00D4FF'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#334155'; }}
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono" style={{ color: '#00D4FF' }}>tons</span>
              </div>
            </div>
          )}
          {specs.bargeType === 'spud' && (
            <p className="mb-3 text-[11px] italic" style={{ color: '#64748B' }}>
              Spud barges are work platforms — DWT not applicable
            </p>
          )}

          {/* Classification Society */}
          <div className="mb-3">
            <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>Classification Society</label>
            <select
              value={specs.classificationSociety || 'ABS'}
              onChange={(e) => handleChange('classificationSociety', e.target.value)}
              className="w-full h-9 px-2.5 rounded text-sm outline-none transition-all duration-200 appearance-none"
              style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
              onFocus={(e) => { e.currentTarget.style.borderColor = '#00D4FF'; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = '#334155'; }}
            >
              <option value="ABS">ABS (American Bureau of Shipping)</option>
              <option value="IRS">IRS (Indian Register of Shipping)</option>
              <option value="Lloyds">Lloyds Register</option>
            </select>
          </div>

          {/* Specific Gravity */}
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>
              Cargo Specific Gravity
              {(specs.bargeType === 'tank' || specs.bargeType === 'hopper') && (
                <span className="ml-1 text-[10px]" style={{ color: '#3B82F6' }} title="Used to calculate required tank/hopper volume">
                  (?)
                </span>
              )}
            </label>
            <input
              type="number"
              value={specs.cargoSpecificGravity}
              onChange={(e) => handleChange('cargoSpecificGravity', parseFloat(e.target.value) || 1.0)}
              min={0.5}
              max={3.0}
              step={0.1}
              className="w-full h-9 px-2.5 rounded text-sm font-mono outline-none transition-all duration-200"
              style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
              onFocus={(e) => { e.currentTarget.style.borderColor = '#00D4FF'; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = '#334155'; }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
