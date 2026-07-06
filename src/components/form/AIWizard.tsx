import { useState, useCallback } from 'react';
import { Bot, Sparkles, Loader2 } from 'lucide-react';
import type { BargeSpecs } from '@/engine/types';
import { generateSpecsFromWizard } from '@/engine/aiService';
import { sanitizeSpecs } from '@/engine/specSanitizer';

interface Props {
  specs: BargeSpecs;
  onApplySpecs: (specs: BargeSpecs) => void;
  onDone: () => void;
}

export default function AIWizard({ specs, onApplySpecs, onDone }: Props) {
  const [loa, setLoa] = useState(specs.loa || 60);
  const [beam, setBeam] = useState(specs.beam || 12);
  const [depth, setDepth] = useState(specs.depth || 4);
  const [draft, setDraft] = useState(specs.draft || 2.5);
  const [purpose, setPurpose] = useState('Deck Cargo Transport');
  const [region, setRegion] = useState('Protected Coastal / Harbors');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const wizardSpecs = await generateSpecsFromWizard(purpose, region, loa, beam, depth, draft);

      // Run the AI output through the deterministic sanitizer. This clamps every
      // value into a valid range and procedurally places deck features so nothing
      // can float off the hull, regardless of what the model returned.
      const finalSpecs = sanitizeSpecs(
        {
          ...wizardSpecs,
          // User's exact basic dimensions always win.
          loa,
          beam,
          depth,
          draft,
          // A tug / anchor-handling vessel is the one manned, powered case.
          isSelfPropelled: /tug|anchor|support/i.test(purpose),
          projectNumber: `AI-${Math.floor(1000 + Math.random() * 9000)}`,
        },
        specs
      );

      onApplySpecs(finalSpecs);
      onDone(); // Switch tab
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred during generation.');
    } finally {
      setIsLoading(false);
    }
  }, [loa, beam, depth, draft, purpose, region, specs, onApplySpecs, onDone]);

  return (
    <form onSubmit={handleSubmit} className="px-4 py-4 space-y-4" style={{ backgroundColor: '#111827' }}>
      <div className="p-3 rounded-lg flex items-start gap-2.5" style={{ backgroundColor: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.15)' }}>
        <Bot size={16} className="mt-0.5" style={{ color: '#00D4FF' }} />
        <div>
          <h3 className="text-xs font-semibold" style={{ color: '#00D4FF' }}>AI Designer Assistant</h3>
          <p className="text-[11px] mt-0.5 leading-relaxed" style={{ color: '#94A3B8' }}>
            Simply enter your key dimensions and select your vessel's operational purpose. The AI will design all internal framing, compartment bulkheads, mooring gear, and shapes matching industry standards.
          </p>
        </div>
      </div>

      {/* Basic dimensions */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>Length Overall (LOA)</label>
          <div className="relative">
            <input
              type="number"
              value={loa}
              onChange={(e) => setLoa(parseFloat(e.target.value) || 0)}
              min={10}
              max={300}
              step="0.1"
              className="w-full h-9 px-2.5 rounded text-sm font-mono outline-none"
              style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
            />
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono" style={{ color: '#00D4FF' }}>m</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>Beam (B)</label>
          <div className="relative">
            <input
              type="number"
              value={beam}
              onChange={(e) => setBeam(parseFloat(e.target.value) || 0)}
              min={3}
              max={60}
              step="0.1"
              className="w-full h-9 px-2.5 rounded text-sm font-mono outline-none"
              style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
            />
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono" style={{ color: '#00D4FF' }}>m</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>Depth (D)</label>
          <div className="relative">
            <input
              type="number"
              value={depth}
              onChange={(e) => setDepth(parseFloat(e.target.value) || 0)}
              min={1}
              max={25}
              step="0.1"
              className="w-full h-9 px-2.5 rounded text-sm font-mono outline-none"
              style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
            />
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono" style={{ color: '#00D4FF' }}>m</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>Design Draft (d)</label>
          <div className="relative">
            <input
              type="number"
              value={draft}
              onChange={(e) => setDraft(parseFloat(e.target.value) || 0)}
              min={0.5}
              max={20}
              step="0.1"
              className="w-full h-9 px-2.5 rounded text-sm font-mono outline-none"
              style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
            />
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono" style={{ color: '#00D4FF' }}>m</span>
          </div>
        </div>
      </div>

      {/* Purpose Selection */}
      <div>
        <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>Primary Operational Purpose</label>
        <select
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          className="w-full h-9 px-2.5 rounded text-sm outline-none appearance-none"
          style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
        >
          <option value="Deck Cargo Transport">Deck Cargo / Equipment Transport</option>
          <option value="Liquid Petroleum Tanker">Liquid Tanker (Oil / Chemicals)</option>
          <option value="Tug Boat / Anchor Handling Support">Tug & Anchor Handling Support</option>
          <option value="Split Hopper Dredging Dump">Split Hopper Dredging Dump</option>
          <option value="Spud Excavation & Crane Platform">Spud Excavation & Crane Platform</option>
        </select>
      </div>

      {/* Region Selection */}
      <div>
        <label className="block text-xs font-medium mb-1" style={{ color: '#94A3B8' }}>Operating Region / Sea State</label>
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="w-full h-9 px-2.5 rounded text-sm outline-none appearance-none"
          style={{ backgroundColor: '#1A2332', border: '1px solid #334155', color: '#F1F5F9' }}
        >
          <option value="Shallow Inland Rivers / Channels">Shallow Inland Rivers / Channels</option>
          <option value="Protected Coastal / Harbors">Protected Coastal / Harbors</option>
          <option value="Open Ocean / Unlimited Offshore">Open Ocean / Unlimited Offshore</option>
        </select>
      </div>

      {error && (
        <p className="text-xs text-red-500 font-medium bg-red-950/20 p-2 rounded border border-red-850/40">
          {error}
        </p>
      )}

      {/* Action Button */}
      <button
        type="submit"
        disabled={isLoading || loa <= 0 || beam <= 0 || depth <= 0 || draft >= depth}
        className="w-full h-10 rounded-lg flex items-center justify-center gap-2 font-semibold text-sm transition-all duration-200"
        style={{
          backgroundColor: '#00D4FF',
          color: '#0B0E14',
          opacity: isLoading || draft >= depth ? 0.6 : 1,
          cursor: isLoading || draft >= depth ? 'not-allowed' : 'pointer',
          boxShadow: '0 0 16px rgba(0,212,255,0.15)',
        }}
      >
        {isLoading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            AI is Designing Spec...
          </>
        ) : (
          <>
            <Sparkles size={15} />
            Generate Design Specifications
          </>
        )}
      </button>
    </form>
  );
}
