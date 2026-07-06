import { Grid3X3 } from 'lucide-react';
import type { BargeSpecs } from '@/engine/types';

interface Props {
  specs: BargeSpecs;
  onChange: (specs: Partial<BargeSpecs>) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

export default function DeckSection({ specs, onChange, isExpanded, onToggle }: Props) {
  const filledCount = [
    specs.deckLoadCapacity > 0,
    specs.framingSystem,
    specs.frameSpacing > 0,
  ].filter(Boolean).length;

  return (
    <div style={{ borderBottom: '1px solid #1E293B' }}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-2.5 transition-colors hover:bg-[#1E2A3A]"
        style={{ backgroundColor: isExpanded ? '#1A2332' : 'transparent' }}
      >
        <div className="flex items-center gap-2">
          <Grid3X3 size={14} style={{ color: '#00D4FF' }} />
          <span className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>Deck Load &amp; Framing</span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-full font-mono"
            style={{ backgroundColor: 'rgba(0,212,255,0.12)', color: '#00D4FF' }}
          >
            {filledCount}/3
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
          {/* Deck Load Capacity */}
          <div className="mb-3">
            <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>Deck Load Capacity</label>
            <div className="relative">
              <input
                type="number"
                value={specs.deckLoadCapacity || ''}
                onChange={(e) => onChange({ deckLoadCapacity: parseFloat(e.target.value) || 0 })}
                min={0}
                className="w-full h-9 px-2.5 rounded text-sm font-mono outline-none transition-all duration-200"
                style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#00D4FF'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(0,212,255,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#334155'; e.currentTarget.style.boxShadow = 'none'; }}
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono" style={{ color: '#00D4FF' }}>tons/m²</span>
            </div>
          </div>

          {/* Framing System */}
          <div className="mb-3">
            <label className="block text-xs font-medium mb-2" style={{ color: '#94A3B8' }}>Framing System</label>
            <div className="flex gap-3">
              {(['transverse', 'longitudinal'] as const).map((sys) => (
                <label key={sys} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="framingSystem"
                    value={sys}
                    checked={specs.framingSystem === sys}
                    onChange={() => onChange({ framingSystem: sys })}
                    className="accent-[#00D4FF]"
                  />
                  <span className="text-xs capitalize" style={{ color: '#F1F5F9' }}>{sys}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Frame Spacing */}
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>Frame Spacing</label>
            <div className="flex gap-2 mb-2">
              {[500, 600, 750].map((spacing) => (
                <button
                  key={spacing}
                  onClick={() => onChange({ frameSpacing: spacing })}
                  className="flex-1 h-9 rounded text-sm font-mono transition-all duration-150"
                  style={{
                    backgroundColor: specs.frameSpacing === spacing ? 'rgba(0,212,255,0.12)' : '#1A2332',
                    border: `1px solid ${specs.frameSpacing === spacing ? '#00D4FF' : '#334155'}`,
                    color: specs.frameSpacing === spacing ? '#00D4FF' : '#94A3B8',
                  }}
                >
                  {spacing} mm
                </button>
              ))}
            </div>
            <div className="relative">
              <input
                type="number"
                value={specs.frameSpacing || ''}
                onChange={(e) => onChange({ frameSpacing: parseFloat(e.target.value) || 0 })}
                min={300}
                max={1200}
                step={50}
                placeholder="Custom spacing"
                className="w-full h-9 px-2.5 rounded text-sm font-mono outline-none transition-all duration-200"
                style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = '#00D4FF'; e.currentTarget.style.boxShadow = '0 0 0 2px rgba(0,212,255,0.15)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = '#334155'; e.currentTarget.style.boxShadow = 'none'; }}
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono" style={{ color: '#00D4FF' }}>mm</span>
            </div>
          </div>

          <p className="mt-2 text-[11px]" style={{ color: '#64748B' }}>
            Standard: 500–600mm (transverse) or 600–750mm (longitudinal). Range: 300–1200mm.
          </p>
        </div>
      )}
    </div>
  );
}
