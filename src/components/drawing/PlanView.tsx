import React from 'react';
import type { BargeGeometry, BargeSpecs } from '@/engine/types';

interface Props {
  geometry: BargeGeometry;
  specs: BargeSpecs;
  showGrid: boolean;
  showDimensions: boolean;
}

function pointsToPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  return `M ${points[0].x} ${points[0].y} ` + points.slice(1).map((p) => `L ${p.x} ${p.y}`).join(' ');
}

function PlanViewComponent({ geometry, specs, showGrid, showDimensions }: Props) {
  const { loa, beam } = specs;
  const {
    planHull, planFrames, planBulkheads, planHatches,
    planManholes, planMooring, planSpudWells,
  } = geometry;

  const halfBeam = beam / 2;
  const padLeft = 8;
  const padRight = 8;
  const padTop = 6;
  const padBottom = 6;
  const viewBoxW = loa + padLeft + padRight;
  const viewBoxH = beam + padTop + padBottom;
  const viewBox = `${-padLeft} ${-halfBeam - padTop} ${viewBoxW} ${viewBoxH}`;

  const gridMajor = 10;
  const gridMinor = 2;

  return (
    <svg
      viewBox={viewBox}
      className="w-full h-full"
      preserveAspectRatio="xMidYMid meet"
      style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace" }}
    >
      <defs>
        <pattern id="plan-grid-major" width={gridMajor} height={gridMajor} patternUnits="userSpaceOnUse">
          <path d={`M ${gridMajor} 0 L 0 0 0 ${gridMajor}`} fill="none" stroke="rgba(100,116,139,0.12)" strokeWidth={0.08} />
        </pattern>
        <pattern id="plan-grid-minor" width={gridMinor} height={gridMinor} patternUnits="userSpaceOnUse">
          <path d={`M ${gridMinor} 0 L 0 0 0 ${gridMinor}`} fill="none" stroke="rgba(100,116,139,0.05)" strokeWidth={0.04} />
        </pattern>
        <marker id="plan-arrow" viewBox="0 0 10 8" refX="10" refY="4" markerWidth="8" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 4 L 0 8 z" fill="#94A3B8" />
        </marker>
        {/* Hatch pattern */}
        <pattern id="hatch-pattern" width={0.3} height={0.3} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={0.3} stroke="#22C55E" strokeWidth={0.04} opacity={0.3} />
        </pattern>
      </defs>

      {/* Background grid */}
      {showGrid && (
        <>
          <rect x={-padLeft} y={-halfBeam - padTop} width={viewBoxW} height={viewBoxH} fill="url(#plan-grid-minor)" />
          <rect x={-padLeft} y={-halfBeam - padTop} width={viewBoxW} height={viewBoxH} fill="url(#plan-grid-major)" />
        </>
      )}

      {/* Centerline (horizontal dash-dot at Y=0) */}
      <line x1={0} y1={0} x2={loa} y2={0} stroke="#EF4444" strokeWidth={0.06} strokeDasharray="0.8,0.4,0.2,0.4" />

      {/* Deck outline */}
      <path d={pointsToPath(planHull)} fill="none" stroke="#FFFFFF" strokeWidth={0.15} strokeLinejoin="round" />

      {/* Frame lines */}
      {planFrames.map((frame, i) => (
        <line
          key={`plan-frame-${i}`}
          x1={frame[0].x} y1={frame[0].y} x2={frame[1].x} y2={frame[1].y}
          stroke="#475569" strokeWidth={0.06} strokeDasharray="0.4,0.2"
        />
      ))}

      {/* Bulkhead lines */}
      {planBulkheads.map((bh, i) => (
        <line
          key={`plan-bhd-${i}`}
          x1={bh[0].x} y1={bh[0].y} x2={bh[1].x} y2={bh[1].y}
          stroke="#F97316" strokeWidth={0.12}
        />
      ))}

      {/* Hatches */}
      {planHatches.map((hatch, i) => (
        <path
          key={`hatch-${i}`}
          d={pointsToPath(hatch)}
          fill="url(#hatch-pattern)"
          stroke="#22C55E"
          strokeWidth={0.08}
        />
      ))}

      {/* Manholes */}
      {planManholes.map((mh, i) => (
        <g key={`mh-${i}`}>
          <circle cx={mh.x} cy={mh.y} r={0.3} fill="none" stroke="#22C55E" strokeWidth={0.06} />
          {/* X inside */}
          <line x1={mh.x - 0.15} y1={mh.y - 0.15} x2={mh.x + 0.15} y2={mh.y + 0.15} stroke="#22C55E" strokeWidth={0.04} />
          <line x1={mh.x + 0.15} y1={mh.y - 0.15} x2={mh.x - 0.15} y2={mh.y + 0.15} stroke="#22C55E" strokeWidth={0.04} />
          <text x={mh.x} y={mh.y - 0.5} textAnchor="middle" fill="#22C55E" fontSize={0.4}>MH{i + 1}</text>
        </g>
      ))}

      {/* Mooring gear symbols */}
      {planMooring.map((mp, i) => {
        const mooring = specs.mooringGear[i];
        if (!mooring) return null;
        const type = mooring.type;
        return (
          <g key={`moor-${i}`}>
            {type === 'bollard' && (
              <circle cx={mp.x} cy={mp.y} r={0.2} fill="none" stroke="#EAB308" strokeWidth={0.08} />
            )}
            {type === 'bitt' && (
              <>
                <circle cx={mp.x - 0.15} cy={mp.y} r={0.12} fill="none" stroke="#EAB308" strokeWidth={0.06} />
                <circle cx={mp.x + 0.15} cy={mp.y} r={0.12} fill="none" stroke="#EAB308" strokeWidth={0.06} />
              </>
            )}
            {type === 'chock' && (
              <rect x={mp.x - 0.25} y={mp.y - 0.12} width={0.5} height={0.24} fill="none" stroke="#EAB308" strokeWidth={0.06} />
            )}
            {type === 'smit_bracket' && (
              <polygon points={`${mp.x},${mp.y - 0.2} ${mp.x + 0.2},${mp.y + 0.15} ${mp.x - 0.2},${mp.y + 0.15}`} fill="none" stroke="#EAB308" strokeWidth={0.06} />
            )}
            <text x={mp.x} y={mp.y - 0.45} textAnchor="middle" fill="#EAB308" fontSize={0.35}>
              {type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ')}
            </text>
          </g>
        );
      })}

      {/* Spud wells */}
      {planSpudWells.map((sw, i) => {
        const swData = specs.spudWells[i];
        const r = swData ? swData.diameter / 2 : 0.3;
        return (
          <g key={`spud-${i}`}>
            <circle cx={sw.x} cy={sw.y} r={r} fill="none" stroke="#475569" strokeWidth={0.1} />
            <line x1={sw.x - r * 0.5} y1={sw.y} x2={sw.x + r * 0.5} y2={sw.y} stroke="#475569" strokeWidth={0.06} />
            <line x1={sw.x} y1={sw.y - r * 0.5} x2={sw.x} y2={sw.y + r * 0.5} stroke="#475569" strokeWidth={0.06} />
          </g>
        );
      })}

      {/* ========== DIMENSIONS ========== */}
      {showDimensions && (
        <>
          {/* LOA dimension */}
          <line x1={0} y1={-halfBeam - 3} x2={loa} y2={-halfBeam - 3} stroke="#94A3B8" strokeWidth={0.06} markerStart="url(#plan-arrow)" markerEnd="url(#plan-arrow)" />
          <line x1={0} y1={-halfBeam - 0.3} x2={0} y2={-halfBeam - 3.3} stroke="#94A3B8" strokeWidth={0.04} />
          <line x1={loa} y1={-halfBeam - 0.3} x2={loa} y2={-halfBeam - 3.3} stroke="#94A3B8" strokeWidth={0.04} />
          <text x={loa / 2} y={-halfBeam - 4} textAnchor="middle" fill="#94A3B8" fontSize={0.65}>
            LOA = {loa.toFixed(1)} m
          </text>

          {/* Beam dimension */}
          <line x1={loa + 3} y1={-halfBeam} x2={loa + 3} y2={halfBeam} stroke="#94A3B8" strokeWidth={0.06} markerStart="url(#plan-arrow)" markerEnd="url(#plan-arrow)" />
          <line x1={loa + 0.3} y1={-halfBeam} x2={loa + 3.3} y2={-halfBeam} stroke="#94A3B8" strokeWidth={0.04} />
          <line x1={loa + 0.3} y1={halfBeam} x2={loa + 3.3} y2={halfBeam} stroke="#94A3B8" strokeWidth={0.04} />
          <text x={loa + 4.3} y={0} textAnchor="middle" fill="#94A3B8" fontSize={0.6} transform={`rotate(90, ${loa + 4.3}, 0)`}>
            B = {beam.toFixed(1)} m
          </text>
        </>
      )}

      {/* Title block */}
      <g transform={`translate(${loa - 18}, ${-halfBeam + 0.5})`}>
        <rect x={0} y={0} width={20} height={5} fill="#0D1117" fillOpacity={0.9} stroke="#94A3B8" strokeWidth={0.06} />
        <line x1={0} y1={2.5} x2={20} y2={2.5} stroke="#94A3B8" strokeWidth={0.04} />
        <line x1={12} y1={0} x2={12} y2={5} stroke="#94A3B8" strokeWidth={0.04} />
        <text x={0.5} y={1.5} fill="#94A3B8" fontSize={0.55}>BARGEFORGE AI</text>
        <text x={0.5} y={2.2} fill="#94A3B8" fontSize={0.45}>BARGE DESIGN SYSTEM</text>
        <text x={12.5} y={1.5} fill="#94A3B8" fontSize={0.45}>Scale: Auto</text>
        <text x={12.5} y={2.2} fill="#94A3B8" fontSize={0.45}>{new Date().toLocaleDateString()}</text>
        <text x={0.5} y={4} fill="#94A3B8" fontSize={0.45}>B: {beam.toFixed(1)} m</text>
        <text x={12.5} y={4} fill="#94A3B8" fontSize={0.45}>Plan View</text>
      </g>
    </svg>
  );
}

const PlanView = React.memo(PlanViewComponent);
PlanView.displayName = 'PlanView';
export default PlanView;
