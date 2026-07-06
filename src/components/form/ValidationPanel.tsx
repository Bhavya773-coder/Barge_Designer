import { useState } from 'react';
import { ShieldCheck, ShieldAlert, ShieldX, ChevronDown } from 'lucide-react';
import type { DesignValidation, ValidationSeverity } from '@/engine/types';

interface Props {
  validation: DesignValidation;
}

const severityConfig: Record<ValidationSeverity, { icon: typeof ShieldCheck; color: string; bg: string; label: string }> = {
  pass: { icon: ShieldCheck, color: '#22C55E', bg: 'rgba(34,197,94,0.08)', label: 'PASS' },
  warning: { icon: ShieldAlert, color: '#F59E0B', bg: 'rgba(245,158,11,0.08)', label: 'WARNING' },
  fail: { icon: ShieldX, color: '#EF4444', bg: 'rgba(239,68,68,0.08)', label: 'FAIL' },
};

export default function ValidationPanel({ validation }: Props) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [filter, setFilter] = useState<ValidationSeverity | 'all'>('all');

  const statusConfig = severityConfig[validation.overallStatus];
  const StatusIcon = statusConfig.icon;

  const filteredResults = filter === 'all'
    ? validation.results
    : validation.results.filter((r) => r.severity === filter);

  return (
    <div style={{ borderBottom: '1px solid #1E293B' }}>
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-4 py-2.5 transition-colors hover:bg-[#1E2A3A]"
        style={{ backgroundColor: isExpanded ? '#1A2332' : 'transparent' }}
      >
        <div className="flex items-center gap-2">
          <StatusIcon size={14} style={{ color: statusConfig.color }} />
          <span className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>Design Validation</span>
          <div className="flex items-center gap-1.5 ml-1">
            {validation.passCount > 0 && (
              <span
                className="text-[10px] px-1.5 py-0.5 rounded-full font-mono"
                style={{ backgroundColor: 'rgba(34,197,94,0.12)', color: '#22C55E' }}
              >
                ✓{validation.passCount}
              </span>
            )}
            {validation.warningCount > 0 && (
              <span
                className="text-[10px] px-1.5 py-0.5 rounded-full font-mono"
                style={{ backgroundColor: 'rgba(245,158,11,0.12)', color: '#F59E0B' }}
              >
                ⚠{validation.warningCount}
              </span>
            )}
            {validation.failCount > 0 && (
              <span
                className="text-[10px] px-1.5 py-0.5 rounded-full font-mono"
                style={{ backgroundColor: 'rgba(239,68,68,0.12)', color: '#EF4444' }}
              >
                ✗{validation.failCount}
              </span>
            )}
          </div>
        </div>
        <ChevronDown
          size={12}
          style={{
            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s',
            color: '#64748B',
          }}
        />
      </button>

      {/* Expandable content */}
      {isExpanded && (
        <div className="px-4 pb-3 pt-1" style={{ backgroundColor: '#111827' }}>
          {/* Filter tabs */}
          <div className="flex items-center gap-1 mb-3">
            {(['all', 'fail', 'warning', 'pass'] as const).map((f) => {
              const count = f === 'all'
                ? validation.results.length
                : validation.results.filter((r) => r.severity === f).length;
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className="text-[11px] px-2 py-1 rounded transition-colors"
                  style={{
                    backgroundColor: filter === f ? 'rgba(0,212,255,0.08)' : 'transparent',
                    color: filter === f ? '#00D4FF' : '#64748B',
                    border: filter === f ? '1px solid rgba(0,212,255,0.2)' : '1px solid transparent',
                  }}
                >
                  {f === 'all' ? `All (${count})` : `${f.charAt(0).toUpperCase() + f.slice(1)} (${count})`}
                </button>
              );
            })}
          </div>

          {/* Results list */}
          <div className="space-y-1.5 max-h-[250px] overflow-y-auto">
            {filteredResults.map((result) => {
              const config = severityConfig[result.severity];
              const Icon = config.icon;
              return (
                <div
                  key={result.id}
                  className="flex items-start gap-2 px-2.5 py-2 rounded text-xs"
                  style={{ backgroundColor: config.bg, border: `1px solid ${config.color}20` }}
                >
                  <Icon size={12} className="mt-0.5 flex-shrink-0" style={{ color: config.color }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-semibold" style={{ color: '#F1F5F9' }}>{result.rule}</span>
                      {result.society && (
                        <span
                          className="text-[9px] px-1 py-0.5 rounded"
                          style={{ backgroundColor: 'rgba(59,130,246,0.12)', color: '#3B82F6' }}
                        >
                          {result.society}
                        </span>
                      )}
                    </div>
                    <p style={{ color: '#94A3B8' }}>{result.message}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
