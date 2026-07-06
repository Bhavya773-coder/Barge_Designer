import { useState, useEffect, useRef, useCallback } from 'react';
import { X, Bot, Download, Loader2, AlertTriangle, RotateCcw } from 'lucide-react';
import type { BargeSpecs, BargeGeometry, DesignValidation } from '@/engine/types';
import { generateReport } from '@/engine/aiService';

interface ReportPanelProps {
  isOpen: boolean;
  onClose: () => void;
  specs: BargeSpecs;
  geometry: BargeGeometry;
  validation: DesignValidation;
}

export default function ReportPanel({ isOpen, onClose, specs, geometry, validation }: ReportPanelProps) {
  const [reportText, setReportText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasGenerated, setHasGenerated] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const handleGenerate = useCallback(async () => {
    setReportText('');
    setError(null);
    setIsGenerating(true);
    setHasGenerated(true);

    abortRef.current = new AbortController();

    try {
      for await (const chunk of generateReport(specs, geometry, validation, abortRef.current.signal)) {
        setReportText((prev) => prev + chunk);
        // Auto-scroll to bottom
        if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message || 'Failed to generate report. Please try again.');
      }
    } finally {
      setIsGenerating(false);
    }
  }, [specs, geometry, validation]);

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
    setIsGenerating(false);
  }, []);

  const handleExport = useCallback(() => {
    const blob = new Blob([reportText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bargeforge_report_${specs.projectNumber}_${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [reportText, specs.projectNumber]);

  // Clean up on unmount
  useEffect(() => {
    return () => { abortRef.current?.abort(); };
  }, []);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[60]"
        style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="fixed right-0 top-0 bottom-0 z-[70] flex flex-col"
        style={{
          width: 'min(720px, 90vw)',
          backgroundColor: '#0D1117',
          borderLeft: '1px solid #1E293B',
          boxShadow: '-8px 0 40px rgba(0,0,0,0.5)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 flex-shrink-0"
          style={{ height: 56, borderBottom: '1px solid #1E293B', backgroundColor: '#111827' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: 'rgba(0,212,255,0.12)' }}
            >
              <Bot size={18} style={{ color: '#00D4FF' }} />
            </div>
            <div>
              <h2 className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>
                AI Design Analysis Report
              </h2>
              <p className="text-[11px]" style={{ color: '#64748B' }}>
                Powered by BargeForge AI • llama3
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {reportText && !isGenerating && (
              <button
                onClick={handleExport}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded transition-colors"
                style={{ color: '#00D4FF', border: '1px solid #00D4FF', backgroundColor: 'transparent' }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(0,212,255,0.08)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                <Download size={13} />
                Export
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded transition-colors"
              style={{ color: '#64748B' }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#F1F5F9'; e.currentTarget.style.backgroundColor = '#1E2A3A'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#64748B'; e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Summary Card */}
        <div className="flex-shrink-0 px-5 py-3" style={{ borderBottom: '1px solid #1E293B', backgroundColor: '#111827' }}>
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: 'Displacement', value: `${geometry.displacement.toFixed(0)}t`, color: '#00D4FF' },
              { label: 'GM', value: `${geometry.gmEstimate.toFixed(2)}m`, color: geometry.gmEstimate > 1 ? '#22C55E' : geometry.gmEstimate > 0.15 ? '#F59E0B' : '#EF4444' },
              { label: 'Freeboard', value: `${geometry.freeboard.toFixed(2)}m`, color: '#00D4FF' },
              { label: 'DWT Cap.', value: `${geometry.deadweightCapacity.toFixed(0)}t`, color: '#00D4FF' },
            ].map((item) => (
              <div
                key={item.label}
                className="text-center px-2 py-2 rounded"
                style={{ backgroundColor: '#1A2332', border: '1px solid #1E293B' }}
              >
                <div className="text-[10px] mb-0.5" style={{ color: '#64748B' }}>{item.label}</div>
                <div className="text-sm font-mono font-semibold" style={{ color: item.color }}>{item.value}</div>
              </div>
            ))}
          </div>

          {/* Validation Summary */}
          <div className="flex items-center gap-3 mt-3">
            <span className="text-[11px]" style={{ color: '#64748B' }}>Validation:</span>
            <span className="text-[11px] flex items-center gap-1" style={{ color: '#22C55E' }}>
              ✓ {validation.passCount} pass
            </span>
            {validation.warningCount > 0 && (
              <span className="text-[11px] flex items-center gap-1" style={{ color: '#F59E0B' }}>
                ⚠ {validation.warningCount} warnings
              </span>
            )}
            {validation.failCount > 0 && (
              <span className="text-[11px] flex items-center gap-1" style={{ color: '#EF4444' }}>
                ✗ {validation.failCount} failures
              </span>
            )}
          </div>
        </div>

        {/* Report Content */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4" style={{ backgroundColor: '#0D1117' }}>
          {!hasGenerated && (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.15)' }}
              >
                <Bot size={32} style={{ color: '#00D4FF' }} />
              </div>
              <div className="text-center">
                <h3 className="text-base font-semibold mb-1" style={{ color: '#F1F5F9' }}>
                  Generate Design Analysis
                </h3>
                <p className="text-sm max-w-sm" style={{ color: '#94A3B8' }}>
                  The AI will analyze your barge specifications and produce a professional naval architecture report with capabilities, limitations, and recommendations.
                </p>
              </div>
              <button
                onClick={handleGenerate}
                className="px-6 py-3 rounded-lg text-sm font-semibold transition-all duration-200 hover:scale-[1.02]"
                style={{
                  backgroundColor: '#00D4FF',
                  color: '#0B0E14',
                  boxShadow: '0 0 20px rgba(0,212,255,0.2)',
                }}
              >
                Generate Report
              </button>
            </div>
          )}

          {hasGenerated && (
            <div className="prose prose-invert max-w-none">
              {/* Render report as formatted text */}
              <div
                className="text-sm leading-relaxed whitespace-pre-wrap"
                style={{ color: '#E2E8F0', fontFamily: "'Inter', system-ui, sans-serif" }}
              >
                {reportText.split('\n').map((line, i) => {
                  // Heading styles
                  if (line.startsWith('### ')) {
                    return (
                      <h3
                        key={i}
                        className="text-base font-bold mt-6 mb-2 pb-1"
                        style={{ color: '#00D4FF', borderBottom: '1px solid #1E293B' }}
                      >
                        {line.replace('### ', '')}
                      </h3>
                    );
                  }
                  if (line.startsWith('## ')) {
                    return (
                      <h2
                        key={i}
                        className="text-lg font-bold mt-6 mb-3 pb-1"
                        style={{ color: '#F1F5F9', borderBottom: '1px solid #334155' }}
                      >
                        {line.replace('## ', '')}
                      </h2>
                    );
                  }
                  if (line.startsWith('# ')) {
                    return (
                      <h1
                        key={i}
                        className="text-xl font-bold mt-4 mb-3"
                        style={{ color: '#F1F5F9' }}
                      >
                        {line.replace('# ', '')}
                      </h1>
                    );
                  }
                  // Bold text
                  if (line.startsWith('**') || line.includes('**')) {
                    const parts = line.split(/(\*\*[^*]+\*\*)/g);
                    return (
                      <p key={i} className="my-1">
                        {parts.map((part, j) =>
                          part.startsWith('**') && part.endsWith('**') ? (
                            <strong key={j} style={{ color: '#F1F5F9' }}>
                              {part.slice(2, -2)}
                            </strong>
                          ) : (
                            <span key={j}>{part}</span>
                          )
                        )}
                      </p>
                    );
                  }
                  // Bullet points
                  if (line.startsWith('- ') || line.startsWith('* ')) {
                    return (
                      <div key={i} className="flex gap-2 my-0.5 ml-2">
                        <span style={{ color: '#00D4FF' }}>•</span>
                        <span>{line.slice(2)}</span>
                      </div>
                    );
                  }
                  // Empty lines
                  if (!line.trim()) return <div key={i} className="h-2" />;
                  // Normal text
                  return <p key={i} className="my-1">{line}</p>;
                })}
              </div>

              {/* Cursor animation while generating */}
              {isGenerating && (
                <span className="inline-block w-2 h-4 ml-0.5 animate-pulse" style={{ backgroundColor: '#00D4FF' }} />
              )}
            </div>
          )}

          {/* Error state */}
          {error && (
            <div
              className="flex items-start gap-3 p-4 rounded-lg mt-4"
              style={{ backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              <AlertTriangle size={16} style={{ color: '#EF4444', marginTop: 2 }} />
              <div>
                <p className="text-sm font-medium" style={{ color: '#EF4444' }}>Error generating report</p>
                <p className="text-xs mt-1" style={{ color: '#94A3B8' }}>{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between px-5 flex-shrink-0"
          style={{ height: 48, borderTop: '1px solid #1E293B', backgroundColor: '#111827' }}
        >
          <span className="text-[11px]" style={{ color: '#64748B' }}>
            {isGenerating ? 'AI is analyzing your design...' : reportText ? `Report generated · ${reportText.length} characters` : 'Ready to analyze'}
          </span>
          <div className="flex items-center gap-2">
            {isGenerating ? (
              <button
                onClick={handleStop}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded transition-colors"
                style={{ color: '#EF4444', border: '1px solid #EF4444', backgroundColor: 'transparent' }}
              >
                Stop
              </button>
            ) : hasGenerated ? (
              <button
                onClick={handleGenerate}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded transition-colors"
                style={{ color: '#00D4FF', border: '1px solid #00D4FF', backgroundColor: 'transparent' }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(0,212,255,0.08)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                <RotateCcw size={12} />
                Regenerate
              </button>
            ) : null}
            {isGenerating && (
              <Loader2 size={14} className="animate-spin" style={{ color: '#00D4FF' }} />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
