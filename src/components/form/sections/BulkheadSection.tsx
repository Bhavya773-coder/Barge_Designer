import { useState, useEffect } from 'react';
import { LayoutPanelLeft } from 'lucide-react';
import type { BargeSpecs } from '@/engine/types';

interface Props {
  specs: BargeSpecs;
  onChange: (specs: Partial<BargeSpecs>) => void;
  isExpanded: boolean;
  onToggle: () => void;
}

export default function BulkheadSection({ specs, onChange, isExpanded, onToggle }: Props) {
  const [tbInput, setTbInput] = useState(specs.transverseBulkheads.join(', '));
  const [lbInput, setLbInput] = useState(specs.longitudinalBulkheads.join(', '));
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Sync with external updates (like reset or import)
  useEffect(() => {
    setTbInput(specs.transverseBulkheads.join(', '));
  }, [specs.transverseBulkheads]);

  useEffect(() => {
    setLbInput(specs.longitudinalBulkheads.join(', '));
  }, [specs.longitudinalBulkheads]);

  const validateTB = (val: string): string => {
    if (!val.trim()) return '';
    const nums = val.split(',').map((s) => parseFloat(s.trim())).filter((n) => !isNaN(n));
    if (nums.length < 1) return 'At least one bulkhead required';
    for (const n of nums) {
      if (n <= 0) return 'Positions must be > 0';
      if (n >= specs.loa) return `Must be < LOA (${specs.loa}m)`;
    }
    // Check sorted
    for (let i = 1; i < nums.length; i++) {
      if (nums[i] <= nums[i - 1]) return 'Positions must be increasing';
    }
    return '';
  };

  const validateLB = (val: string): string => {
    if (!val.trim()) return '';
    const nums = val.split(',').map((s) => parseFloat(s.trim())).filter((n) => !isNaN(n));
    const halfBeam = specs.beam / 2;
    for (const n of nums) {
      if (Math.abs(n) >= halfBeam) return `Must be < Beam/2 (${halfBeam.toFixed(1)}m)`;
    }
    return '';
  };

  const handleTBBlur = () => {
    const err = validateTB(tbInput);
    setErrors((p) => ({ ...p, tb: err }));
    if (!err) {
      const nums = tbInput.split(',').map((s) => parseFloat(s.trim())).filter((n) => !isNaN(n));
      const unique = [...new Set(nums)].sort((a, b) => a - b);
      onChange({ transverseBulkheads: unique });
    }
  };

  const handleLBBlur = () => {
    const err = validateLB(lbInput);
    setErrors((p) => ({ ...p, lb: err }));
    if (!err) {
      const nums = lbInput.split(',').map((s) => parseFloat(s.trim())).filter((n) => !isNaN(n));
      onChange({ longitudinalBulkheads: [...new Set(nums)].sort((a, b) => a - b) });
    }
  };

  const filledCount = [
    specs.transverseBulkheads.length > 0,
    specs.collisionBulkhead > 0,
  ].filter(Boolean).length;

  return (
    <div style={{ borderBottom: '1px solid #1E293B' }}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-2.5 transition-colors hover:bg-[#1E2A3A]"
        style={{ backgroundColor: isExpanded ? '#1A2332' : 'transparent' }}
      >
        <div className="flex items-center gap-2">
          <LayoutPanelLeft size={14} style={{ color: '#00D4FF' }} />
          <span className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>Bulkhead Placement</span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-full font-mono"
            style={{ backgroundColor: 'rgba(0,212,255,0.12)', color: '#00D4FF' }}
          >
            {filledCount}/2+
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
          {/* Transverse Bulkheads */}
          <div className="mb-3">
            <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>
              Transverse Bulkhead Positions (from bow, m)
            </label>
            <input
              type="text"
              value={tbInput}
              onChange={(e) => setTbInput(e.target.value)}
              onBlur={handleTBBlur}
              placeholder="e.g., 5, 20, 40, 55"
              className="w-full h-9 px-2.5 rounded text-sm font-mono outline-none transition-all duration-200"
              style={{
                backgroundColor: '#1A2332',
                border: `1px solid ${errors.tb ? '#EF4444' : '#334155'}`,
                color: '#F1F5F9',
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = errors.tb ? '#EF4444' : '#00D4FF'; }}
            />
            {errors.tb && <span className="text-[10px] mt-0.5 block" style={{ color: '#EF4444' }}>{errors.tb}</span>}
          </div>

          {/* Longitudinal Bulkheads */}
          <div className="mb-3">
            <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>
              Longitudinal Bulkhead Positions (from CL, m)
            </label>
            <input
              type="text"
              value={lbInput}
              onChange={(e) => setLbInput(e.target.value)}
              onBlur={handleLBBlur}
              placeholder="e.g., 0, 3 (comma-separated, +/-)"
              className="w-full h-9 px-2.5 rounded text-sm font-mono outline-none transition-all duration-200"
              style={{
                backgroundColor: '#1A2332',
                border: `1px solid ${errors.lb ? '#EF4444' : '#334155'}`,
                color: '#F1F5F9',
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = errors.lb ? '#EF4444' : '#00D4FF'; }}
            />
            {errors.lb && <span className="text-[10px] mt-0.5 block" style={{ color: '#EF4444' }}>{errors.lb}</span>}
          </div>

          {/* Collision Bulkhead */}
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>
              Collision Bulkhead (from bow)
              <span
                className="ml-1.5 text-[10px] px-1 py-0.5 rounded"
                style={{ backgroundColor: 'rgba(59,130,246,0.12)', color: '#3B82F6' }}
              >
                ABS Rule: 5% of LOA
              </span>
            </label>
            <div className="relative">
              <input
                type="number"
                value={specs.collisionBulkhead || ''}
                onChange={(e) => onChange({ collisionBulkhead: parseFloat(e.target.value) || 0 })}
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
        </div>
      )}
    </div>
  );
}
