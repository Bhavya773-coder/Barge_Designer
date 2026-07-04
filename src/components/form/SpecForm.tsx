import { useState, useCallback } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { BargeSpecs } from '@/engine/types';
import DimensionsSection from './sections/DimensionsSection';
import TypeSection from './sections/TypeSection';
import DeckSection from './sections/DeckSection';
import BulkheadSection from './sections/BulkheadSection';
import BowSternSection from './sections/BowSternSection';
import DeckFeaturesSection from './sections/DeckFeaturesSection';
import MooringSection from './sections/MooringSection';
import SpudSection from './sections/SpudSection';

interface SpecFormProps {
  specs: BargeSpecs;
  onChange: (specs: BargeSpecs) => void;
}

const sectionOrder = [
  'dimensions',
  'type',
  'deck',
  'bulkhead',
  'bowstern',
  'deckfeatures',
  'mooring',
  'spud',
] as const;

type SectionKey = typeof sectionOrder[number];

export default function SpecForm({ specs, onChange }: SpecFormProps) {
  const [expanded, setExpanded] = useState<Set<SectionKey>>(new Set(['dimensions', 'type']));

  const toggleSection = useCallback((key: SectionKey) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const handleChange = useCallback((partial: Partial<BargeSpecs>) => {
    onChange({ ...specs, ...partial });
  }, [specs, onChange]);

  // Calculate filled fields for progress
  const totalFields = 12; // Approximate count
  let filledFields = 0;
  if (specs.loa > 0) filledFields++;
  if (specs.beam > 0) filledFields++;
  if (specs.depth > 0) filledFields++;
  if (specs.draft > 0) filledFields++;
  if (specs.bargeType) filledFields++;
  if (specs.dwt > 0) filledFields++;
  if (specs.cargoType) filledFields++;
  if (specs.deckLoadCapacity > 0) filledFields++;
  if (specs.framingSystem) filledFields++;
  if (specs.frameSpacing > 0) filledFields++;
  if (specs.bowShape) filledFields++;
  if (specs.sternShape) filledFields++;

  const progress = Math.min(100, (filledFields / totalFields) * 100);

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: '#111827' }}>
      {/* Panel Header */}
      <div
        className="flex-shrink-0 px-5 py-4"
        style={{
          borderBottom: '1px solid #1E293B',
          backgroundColor: '#111827',
        }}
      >
        <div className="flex items-center justify-between mb-1">
          <div>
            <h2 className="text-lg font-semibold" style={{ color: '#F1F5F9' }}>Specifications</h2>
            <p className="text-xs" style={{ color: '#64748B' }}>Define your barge parameters</p>
          </div>
          <div className="text-right">
            <span className="text-[11px] font-mono" style={{ color: '#64748B' }}>
              {filledFields} of {totalFields} filled
            </span>
          </div>
        </div>
        {/* Progress bar */}
        <div className="w-full h-[3px] rounded-full overflow-hidden" style={{ backgroundColor: '#1A2332' }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${progress}%`, backgroundColor: '#00D4FF' }}
          />
        </div>
      </div>

      {/* Scrollable Form Content */}
      <div className="flex-1 overflow-y-auto" style={{ backgroundColor: '#111827' }}>
        <DimensionsSection
          specs={specs}
          onChange={handleChange}
          isExpanded={expanded.has('dimensions')}
          onToggle={() => toggleSection('dimensions')}
        />
        <TypeSection
          specs={specs}
          onChange={handleChange}
          isExpanded={expanded.has('type')}
          onToggle={() => toggleSection('type')}
        />
        <DeckSection
          specs={specs}
          onChange={handleChange}
          isExpanded={expanded.has('deck')}
          onToggle={() => toggleSection('deck')}
        />
        <BulkheadSection
          specs={specs}
          onChange={handleChange}
          isExpanded={expanded.has('bulkhead')}
          onToggle={() => toggleSection('bulkhead')}
        />
        <BowSternSection
          specs={specs}
          onChange={handleChange}
          isExpanded={expanded.has('bowstern')}
          onToggle={() => toggleSection('bowstern')}
        />
        <DeckFeaturesSection
          specs={specs}
          onChange={handleChange}
          isExpanded={expanded.has('deckfeatures')}
          onToggle={() => toggleSection('deckfeatures')}
        />
        <MooringSection
          specs={specs}
          onChange={handleChange}
          isExpanded={expanded.has('mooring')}
          onToggle={() => toggleSection('mooring')}
        />
        <SpudSection
          specs={specs}
          onChange={handleChange}
          isExpanded={expanded.has('spud')}
          onToggle={() => toggleSection('spud')}
        />
      </div>

      {/* Panel Footer */}
      <div
        className="flex-shrink-0 flex items-center justify-between px-5 py-3"
        style={{
          borderTop: '1px solid #1E293B',
          backgroundColor: '#111827',
        }}
      >
        <div className="flex items-center gap-1.5">
          <CheckCircle2 size={12} color="#22C55E" />
          <span className="text-xs" style={{ color: '#22C55E' }}>Auto-save enabled</span>
        </div>
        <button
          onClick={() => {/* Trigger full redraw */}}
          className="px-4 py-2 rounded text-sm font-semibold transition-all duration-200 hover:shadow-[0_0_12px_rgba(0,212,255,0.2)]"
          style={{ backgroundColor: '#00D4FF', color: '#0B0E14' }}
        >
          Generate Drawing
        </button>
      </div>
    </div>
  );
}
