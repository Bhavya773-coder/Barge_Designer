import { ArrowRight } from 'lucide-react';
import type { BargeSpecs } from '@/engine/types';

interface Props {
  specs: BargeSpecs;
  onChange: (specs: Partial<BargeSpecs>) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

export default function BowSternSection({ specs, onChange, isExpanded, onToggle }: Props) {
  const filledCount = [
    specs.bowShape,
    specs.sternShape,
    specs.bottomProfile,
  ].filter(Boolean).length;

  return (
    <div style={{ borderBottom: '1px solid #1E293B' }}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-2.5 transition-colors hover:bg-[#1E2A3A]"
        style={{ backgroundColor: isExpanded ? '#1A2332' : 'transparent' }}
      >
        <div className="flex items-center gap-2">
          <ArrowRight size={14} style={{ color: '#00D4FF' }} />
          <span className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>Bow &amp; Stern Geometry</span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-full font-mono"
            style={{ backgroundColor: 'rgba(0,212,255,0.12)', color: '#00D4FF' }}
          >
            {filledCount}/5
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
          {/* Bow Shape */}
          <div className="mb-3">
            <label className="block text-xs font-medium mb-2" style={{ color: '#94A3B8' }}>Bow Shape</label>
            <div className="flex gap-3">
              {(['raked', 'spoon'] as const).map((shape) => (
                <label key={shape} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="bowShape"
                    value={shape}
                    checked={specs.bowShape === shape}
                    onChange={() => onChange({ bowShape: shape })}
                    className="accent-[#00D4FF]"
                  />
                  <span className="text-xs capitalize" style={{ color: '#F1F5F9' }}>{shape}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Bow Rake Length - only for raked */}
          {specs.bowShape === 'raked' && (
            <>
              <div className="mb-3">
                <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>Bow Rake Length</label>
                <div className="relative">
                  <input
                    type="number"
                    value={specs.bowRakeLength || ''}
                    onChange={(e) => onChange({ bowRakeLength: parseFloat(e.target.value) || 0 })}
                    min={0.1}
                    max={specs.loa * 0.15}
                    step={0.1}
                    className="w-full h-9 px-2.5 rounded text-sm font-mono outline-none transition-all duration-200"
                    style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = '#00D4FF'; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = '#334155'; }}
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono" style={{ color: '#00D4FF' }}>m</span>
                </div>
              </div>
              <div className="mb-3">
                <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>Bow Swim Angle</label>
                <div className="relative">
                  <input
                    type="number"
                    value={specs.bowSwimAngle || ''}
                    onChange={(e) => onChange({ bowSwimAngle: parseFloat(e.target.value) || 0 })}
                    min={15}
                    max={45}
                    step={1}
                    className="w-full h-9 px-2.5 rounded text-sm font-mono outline-none transition-all duration-200"
                    style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = '#00D4FF'; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = '#334155'; }}
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono" style={{ color: '#00D4FF' }}>°</span>
                </div>
              </div>
            </>
          )}

          {/* Stern Shape */}
          <div className="mb-3">
            <label className="block text-xs font-medium mb-2" style={{ color: '#94A3B8' }}>Stern Shape</label>
            <div className="flex gap-3 flex-wrap">
              {(['square', 'raked', 'skeg'] as const).map((shape) => (
                <label key={shape} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="sternShape"
                    value={shape}
                    checked={specs.sternShape === shape}
                    onChange={() => onChange({ sternShape: shape })}
                    className="accent-[#00D4FF]"
                  />
                  <span className="text-xs capitalize" style={{ color: '#F1F5F9' }}>{shape}</span>
                </label>
              ))}
            </div>
          </div>

          {specs.sternShape === 'raked' && (
            <div className="mb-3">
              <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>Stern Rake Length</label>
              <div className="relative">
                <input
                  type="number"
                  value={specs.sternRakeLength || ''}
                  onChange={(e) => onChange({ sternRakeLength: parseFloat(e.target.value) || 0 })}
                  min={0}
                  max={specs.loa * 0.15}
                  step={0.1}
                  className="w-full h-9 px-2.5 rounded text-sm font-mono outline-none transition-all duration-200"
                  style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#00D4FF'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#334155'; }}
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono" style={{ color: '#00D4FF' }}>m</span>
              </div>
            </div>
          )}

          {specs.sternShape === 'skeg' && (
            <p className="mb-3 text-[11px] italic" style={{ color: '#64748B' }}>
              Skeg depth will be 15% of draft
            </p>
          )}

          {/* Bottom Profile */}
          <div className="mb-3">
            <label className="block text-xs font-medium mb-2" style={{ color: '#94A3B8' }}>Bottom Profile</label>
            <div className="flex gap-3">
              {(['flat', 'v_bottom'] as const).map((profile) => (
                <label key={profile} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="bottomProfile"
                    value={profile}
                    checked={specs.bottomProfile === profile}
                    onChange={() => onChange({ bottomProfile: profile })}
                    className="accent-[#00D4FF]"
                  />
                  <span className="text-xs" style={{ color: '#F1F5F9' }}>{profile === 'v_bottom' ? 'V-Bottom' : 'Flat'}</span>
                </label>
              ))}
            </div>
          </div>

          {/* V-Bottom Angle */}
          {specs.bottomProfile === 'v_bottom' && (
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>V-Bottom Angle</label>
              <div className="relative">
                <input
                  type="number"
                  value={specs.vBottomAngle || ''}
                  onChange={(e) => onChange({ vBottomAngle: parseFloat(e.target.value) || 0 })}
                  min={5}
                  max={30}
                  step={1}
                  className="w-full h-9 px-2.5 rounded text-sm font-mono outline-none transition-all duration-200"
                  style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = '#00D4FF'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = '#334155'; }}
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono" style={{ color: '#00D4FF' }}>°</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
