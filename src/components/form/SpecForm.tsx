import { useState, useCallback } from 'react';
import { CheckCircle2, Bot } from 'lucide-react';
import type { BargeSpecs, BargeGeometry, DesignValidation } from '@/engine/types';
import ValidationPanel from './ValidationPanel';
import CoDesignerChat from './CoDesignerChat';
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
  geometry: BargeGeometry;
  validation: DesignValidation;
  onOpenReport: () => void;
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

export default function SpecForm({ specs, onChange, geometry, validation, onOpenReport }: SpecFormProps) {
  const [expanded, setExpanded] = useState<Set<SectionKey>>(new Set(['dimensions', 'type']));
  const [formTab, setFormTab] = useState<'wizard' | 'manual'>('wizard');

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
  const totalFields = 12;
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

  const handleGenerateDrawing = useCallback(() => {
    const failResults = validation.results.filter(r => r.severity === 'fail');
    if (failResults.length > 0) {
      const el = document.querySelector('[data-validation-panel]');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        el.classList.add('animate-pulse');
        setTimeout(() => el.classList.remove('animate-pulse'), 2000);
      }
    }
  }, [validation]);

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

        {/* Key hydrostatics summary */}
        <div className="grid grid-cols-3 gap-2 mt-3">
          {[
            { label: 'Δ (Disp.)', value: `${geometry.displacement.toFixed(0)}t` },
            { label: 'GM', value: `${geometry.gmEstimate.toFixed(2)}m` },
            { label: 'DWT Cap.', value: `${geometry.deadweightCapacity.toFixed(0)}t` },
          ].map(item => (
            <div
              key={item.label}
              className="text-center px-1.5 py-1.5 rounded"
              style={{ backgroundColor: '#1A2332', border: '1px solid #1E293B' }}
            >
              <div className="text-[9px]" style={{ color: '#64748B' }}>{item.label}</div>
              <div className="text-xs font-mono font-semibold" style={{ color: '#00D4FF' }}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex px-4 py-1.5 border-b border-[#1E293B]" style={{ backgroundColor: '#0D1117' }}>
        <button
          onClick={() => setFormTab('wizard')}
          className="flex-1 py-1.5 text-xs font-semibold rounded transition-all duration-155"
          style={{
            backgroundColor: formTab === 'wizard' ? '#1A2332' : 'transparent',
            color: formTab === 'wizard' ? '#00D4FF' : '#64748B',
            border: formTab === 'wizard' ? '1px solid rgba(0,212,255,0.15)' : '1px solid transparent',
          }}
        >
          AI Co-Designer
        </button>
        <button
          onClick={() => setFormTab('manual')}
          className="flex-1 py-1.5 text-xs font-semibold rounded transition-all duration-155"
          style={{
            backgroundColor: formTab === 'manual' ? '#1A2332' : 'transparent',
            color: formTab === 'manual' ? '#00D4FF' : '#64748B',
            border: formTab === 'manual' ? '1px solid rgba(0,212,255,0.15)' : '1px solid transparent',
          }}
        >
          Manual Parameters
        </button>
      </div>

      {/* Scrollable Form Content */}
      <div className="flex-1 overflow-y-auto" style={{ backgroundColor: '#111827' }}>
        {formTab === 'wizard' ? (
          <CoDesignerChat
            specs={specs}
            geometry={geometry}
            validation={validation}
            onApplySpecs={onChange}
          />
        ) : (
          <>
            {/* Validation Panel */}
            <div data-validation-panel>
              <ValidationPanel validation={validation} />
            </div>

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
          </>
        )}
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
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenReport}
            className="flex items-center gap-1.5 px-3 py-2 rounded text-xs font-semibold transition-all duration-200"
            style={{
              border: '1px solid #00D4FF',
              color: '#00D4FF',
              backgroundColor: 'transparent',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(0,212,255,0.08)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
          >
            <Bot size={13} />
            AI Report
          </button>
          <button
            onClick={handleGenerateDrawing}
            className="px-4 py-2 rounded text-sm font-semibold transition-all duration-200 hover:shadow-[0_0_12px_rgba(0,212,255,0.2)]"
            style={{ backgroundColor: '#00D4FF', color: '#0B0E14' }}
          >
            Validate Design
          </button>
        </div>
      </div>
    </div>
  );
}
