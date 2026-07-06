import React, { useState } from 'react';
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

/**
 * Helper component to draw text with an automatic background knockout mask
 * to prevent overlap with drawing lines.
 */
function MaskedText({ x, y, children, fill, fontSize, textAnchor = 'middle', fontWeight, transform }: {
  x: number;
  y: number;
  children: React.ReactNode;
  fill: string;
  fontSize: number;
  textAnchor?: 'start' | 'middle' | 'end';
  fontWeight?: string;
  transform?: string;
}) {
  const textStr = String(children);
  const textWidthEstimate = textStr.length * fontSize * 0.55;
  const textHeight = fontSize * 1.25;
  
  let rx = x - textWidthEstimate / 2;
  if (textAnchor === 'start') rx = x;
  if (textAnchor === 'end') rx = x - textWidthEstimate;

  const ry = y - fontSize * 0.95;

  return (
    <g transform={transform}>
      <rect
        x={rx - 0.15}
        y={ry}
        width={textWidthEstimate + 0.3}
        height={textHeight}
        fill="#0D1117"
        opacity={0.9}
        rx={0.1}
      />
      <text x={x} y={y} textAnchor={textAnchor} fill={fill} fontSize={fontSize} fontWeight={fontWeight}>
        {children}
      </text>
    </g>
  );
}

/**
 * Plan View — GA Plan detail level with Multi-Deck switching.
 * Levels:
 * 1. Main Deck Plan (Bollards, hatches, winches, deckhouse casing)
 * 2. Bottom Hold Plan (Bulkheads, longitudinal girders, engines, generators)
 * 3. Bridge Deck Plan (Wheelhouse console layout, funnel casing, wheelhouse windows)
 */
function PlanViewComponent({ geometry, specs, showGrid, showDimensions }: Props) {
  const { loa, beam } = specs;
  const {
    planHull, planFrames, planBulkheads, planHatches,
    planManholes, planMooring, planSpudWells,
    planSuperstructure, planEngines, planGenerators, planConsole,
  } = geometry;

  const [deckLevel, setDeckLevel] = useState<'main' | 'hold' | 'bridge'>('main');

  const halfBeam = beam / 2;
  const padLeft = 8;
  const padRight = 8;
  const padTop = 6;
  const padBottom = 8;
  const viewBoxW = loa + padLeft + padRight;
  const viewBoxH = beam + padTop + padBottom;
  const viewBox = `${-padLeft} ${-halfBeam - padTop} ${viewBoxW} ${viewBoxH}`;

  const gridMajor = 10;
  const gridMinor = 2;

  return (
    <div className="relative w-full h-full">
      {/* Sub-Deck selector tabs overlay (positioned top-right outside SVG) */}
      <div className="absolute top-3 right-4 z-10 flex gap-1.5 p-1 rounded-lg bg-[#111827] border border-[#334155] select-none">
        {[
          { id: 'main' as const, label: 'Main Deck' },
          { id: 'hold' as const, label: 'Hold / Engines' },
          { id: 'bridge' as const, label: 'Bridge Deck' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setDeckLevel(tab.id)}
            className="text-[10px] font-semibold px-2.5 py-1 rounded transition-colors duration-150"
            style={{
              backgroundColor: deckLevel === tab.id ? '#00D4FF' : 'transparent',
              color: deckLevel === tab.id ? '#0B0E14' : '#94A3B8',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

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
          {/* Hatch cover pattern */}
          <pattern id="hatch-pattern" width={0.3} height={0.3} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1={0} y1={0} x2={0} y2={0.3} stroke="#22C55E" strokeWidth={0.04} opacity={0.3} />
          </pattern>
          {/* Engine block hatching */}
          <pattern id="engine-pattern" width={0.4} height={0.4} patternUnits="userSpaceOnUse" patternTransform="rotate(135)">
            <line x1={0} y1={0} x2={0} y2={0.4} stroke="#EF4444" strokeWidth={0.06} opacity={0.4} />
          </pattern>
        </defs>

        {/* Background grid */}
        {showGrid && (
          <>
            <rect x={-padLeft} y={-halfBeam - padTop} width={viewBoxW} height={viewBoxH} fill="url(#plan-grid-minor)" />
            <rect x={-padLeft} y={-halfBeam - padTop} width={viewBoxW} height={viewBoxH} fill="url(#plan-grid-major)" />
          </>
        )}

        {/* Centerline */}
        <line x1={0} y1={0} x2={loa} y2={0} stroke="#EF4444" strokeWidth={0.06} strokeDasharray="0.8,0.4,0.2,0.4" />

        {/* Outer Deck outline */}
        <path d={pointsToPath(planHull)} fill="#111827" stroke="#FFFFFF" strokeWidth={0.15} strokeLinejoin="round" />

        {/* Frame lines & labels */}
        {planFrames.map((frame, i) => {
          const fx = frame[0].x;
          const showLabel = planFrames.length < 15 || i % 5 === 0 || i === planFrames.length - 1;
          return (
            <g key={`plan-frame-${i}`}>
              <line
                x1={fx} y1={frame[0].y} x2={fx} y2={frame[1].y}
                stroke="#475569" strokeWidth={0.05} strokeDasharray="0.4,0.2"
              />
              {showLabel && (
                <>
                  <MaskedText x={fx} y={frame[0].y - 0.4} fill="#64748B" fontSize={0.45}>
                    F{i + 1}
                  </MaskedText>
                  <MaskedText x={fx} y={frame[1].y + 0.8} fill="#64748B" fontSize={0.4}>
                    {fx.toFixed(1)}m
                  </MaskedText>
                </>
              )}
            </g>
          );
        })}

        {/* Watertight Bulkheads */}
        {planBulkheads.map((bh, i) => (
          <line
            key={`plan-bhd-${i}`}
            x1={bh[0].x} y1={bh[0].y} x2={bh[1].x} y2={bh[1].y}
            stroke="#F97316" strokeWidth={0.14}
          />
        ))}

        {/* LEVEL 1: MAIN DECK */}
        {deckLevel === 'main' && (
          <>
            {/* Superstructure outline */}
            {planSuperstructure.map((item, i) => (
              <path key={`plan-sh-${i}`} d={pointsToPath(item)} fill="#1A2332" stroke="#FFFFFF" strokeWidth={0.12} />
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
                <circle cx={mh.x} cy={mh.y} r={0.3} fill="#111827" stroke="#22C55E" strokeWidth={0.06} />
                <line x1={mh.x - 0.15} y1={mh.y - 0.15} x2={mh.x + 0.15} y2={mh.y + 0.15} stroke="#22C55E" strokeWidth={0.04} />
                <line x1={mh.x + 0.15} y1={mh.y - 0.15} x2={mh.x - 0.15} y2={mh.y + 0.15} stroke="#22C55E" strokeWidth={0.04} />
                <MaskedText x={mh.x} y={mh.y - 0.55} fill="#22C55E" fontSize={0.4}>MH{i + 1}</MaskedText>
              </g>
            ))}

            {/* Mooring Gear */}
            {planMooring.map((mp, i) => {
              const mooring = specs.mooringGear[i];
              if (!mooring) return null;
              const type = mooring.type;
              return (
                <g key={`moor-${i}`}>
                  {type === 'bollard' && (
                    <circle cx={mp.x} cy={mp.y} r={0.2} fill="#EAB308" stroke="#FFFFFF" strokeWidth={0.05} />
                  )}
                  {type === 'bitt' && (
                    <>
                      <circle cx={mp.x - 0.12} cy={mp.y} r={0.1} fill="#EAB308" stroke="#FFFFFF" strokeWidth={0.04} />
                      <circle cx={mp.x + 0.12} cy={mp.y} r={0.1} fill="#EAB308" stroke="#FFFFFF" strokeWidth={0.04} />
                    </>
                  )}
                  {type === 'chock' && (
                    <rect x={mp.x - 0.25} y={mp.y - 0.12} width={0.5} height={0.24} fill="none" stroke="#EAB308" strokeWidth={0.06} />
                  )}
                  {type === 'smit_bracket' && (
                    <polygon points={`${mp.x},${mp.y - 0.2} ${mp.x + 0.18},${mp.y + 0.15} ${mp.x - 0.18},${mp.y + 0.15}`} fill="#EAB308" stroke="#FFFFFF" strokeWidth={0.04} />
                  )}
                  <MaskedText x={mp.x} y={mp.y - 0.45} fill="#EAB308" fontSize={0.35}>
                    {type.replace('_', ' ')}
                  </MaskedText>
                </g>
              );
            })}

            {/* Spud Wells */}
            {planSpudWells.map((sw, i) => {
              const swData = specs.spudWells[i];
              const r = swData ? swData.diameter / 2 : 0.3;
              return (
                <g key={`spud-${i}`}>
                  <circle cx={sw.x} cy={sw.y} r={r} fill="#111827" stroke="#475569" strokeWidth={0.1} />
                  <line x1={sw.x - r * 0.5} y1={sw.y} x2={sw.x + r * 0.5} y2={sw.y} stroke="#475569" strokeWidth={0.06} />
                  <line x1={sw.x} y1={sw.y - r * 0.5} x2={sw.x} y2={sw.y + r * 0.5} stroke="#475569" strokeWidth={0.06} />
                </g>
              );
            })}
          </>
        )}

        {/* LEVEL 2: HOLD & ENGINE ROOM PLAN */}
        {deckLevel === 'hold' && (
          <>
            {/* Twin Main Engines */}
            {planEngines.map((eng, i) => (
              <g key={`engine-${i}`}>
                <path d={pointsToPath(eng)} fill="url(#engine-pattern)" stroke="#EF4444" strokeWidth={0.08} />
                <MaskedText x={eng[0].x + 1.7} y={(eng[0].y + eng[2].y)/2 + 0.15} fill="#EF4444" fontSize={0.35}>
                  MAIN ENGINE {i + 1}
                </MaskedText>
              </g>
            ))}

            {/* Generator Sets */}
            {planGenerators.map((gen, i) => (
              <g key={`gen-${i}`}>
                <path d={pointsToPath(gen)} fill="#1A2332" stroke="#00D4FF" strokeWidth={0.08} />
                <MaskedText x={gen[0].x + 0.8} y={(gen[0].y + gen[2].y)/2 + 0.15} fill="#00D4FF" fontSize={0.3}>
                  GENSET {i + 1}
                </MaskedText>
              </g>
            ))}

            {/* Shaft & Propeller indicator lines */}
            {planEngines.map((eng, i) => {
              const midY = (eng[0].y + eng[2].y)/2;
              return (
                <g key={`shaft-${i}`}>
                  {/* Shaft line */}
                  <line x1={eng[0].x - 0.5} y1={midY} x2={0.5} y2={midY} stroke="#94A3B8" strokeWidth={0.08} strokeDasharray="0.3,0.1" />
                  {/* Propeller symbol */}
                  <line x1={0.5} y1={midY - 0.4} x2={0.5} y2={midY + 0.4} stroke="#FFFFFF" strokeWidth={0.12} />
                  <polygon points={`0.5,${midY} 0.2,${midY - 0.3} 0.2,${midY + 0.3}`} fill="#FFFFFF" />
                </g>
              );
            })}

            {/* Hold label */}
            <MaskedText x={loa * 0.6} y={0} fill="#64748B" fontSize={0.8} fontWeight="bold">
              CARGO HOLD / INTERNAL TANKS
            </MaskedText>
          </>
        )}

        {/* LEVEL 3: BRIDGE DECK PLAN */}
        {deckLevel === 'bridge' && (
          <>
            {/* Wheelhouse shape */}
            {planSuperstructure.length > 1 ? (
              <path d={pointsToPath(planSuperstructure[0])} fill="#111827" stroke="#FFFFFF" strokeWidth={0.12} strokeDasharray="0.6,0.3" />
            ) : null}

            {planConsole.length > 0 && (
              <g>
                {/* Console */}
                <path d={pointsToPath(planConsole)} fill="#1A2332" stroke="#00D4FF" strokeWidth={0.08} />
                <MaskedText x={planConsole[0].x + 0.4} y={0.15} fill="#00D4FF" fontSize={0.35}>
                  HELM CONSOLE
                </MaskedText>
                {/* Helm Wheel */}
                <circle cx={planConsole[0].x + 0.4} cy={0} r={0.2} fill="none" stroke="#FFFFFF" strokeWidth={0.05} />
                <line x1={planConsole[0].x + 0.4} y1={-0.2} x2={planConsole[0].x + 0.4} y2={0.2} stroke="#FFFFFF" strokeWidth={0.04} />
                <line x1={planConsole[0].x + 0.2} y1={0} x2={planConsole[0].x + 0.6} y2={0} stroke="#FFFFFF" strokeWidth={0.04} />
              </g>
            )}

            {/* Master and Crew cabins label */}
            <MaskedText x={loa * 0.15} y={0} fill="#64748B" fontSize={0.6}>
              ACCOMMODATION DECKHOUSE
            </MaskedText>
          </>
        )}

        {/* ========== DIMENSIONS (screen coords, unflipped) ========== */}
        {showDimensions && (
          <>
            {/* LOA dimension */}
            <line x1={0} y1={-halfBeam - 3.5} x2={loa} y2={-halfBeam - 3.5} stroke="#94A3B8" strokeWidth={0.06} markerStart="url(#plan-arrow)" markerEnd="url(#plan-arrow)" />
            <line x1={0} y1={-halfBeam - 0.3} x2={0} y2={-halfBeam - 3.8} stroke="#94A3B8" strokeWidth={0.04} />
            <line x1={loa} y1={-halfBeam - 0.3} x2={loa} y2={-halfBeam - 3.8} stroke="#94A3B8" strokeWidth={0.04} />
            <MaskedText x={loa / 2} y={-halfBeam - 4.2} fill="#94A3B8" fontSize={0.65}>
              LOA = {loa.toFixed(1)} m
            </MaskedText>

            {/* Beam dimension */}
            <line x1={loa + 3.5} y1={-halfBeam} x2={loa + 3.5} y2={halfBeam} stroke="#94A3B8" strokeWidth={0.06} markerStart="url(#plan-arrow)" markerEnd="url(#plan-arrow)" />
            <line x1={loa + 0.3} y1={-halfBeam} x2={loa + 3.8} y2={-halfBeam} stroke="#94A3B8" strokeWidth={0.04} />
            <line x1={loa + 0.3} y1={halfBeam} x2={loa + 3.8} y2={halfBeam} stroke="#94A3B8" strokeWidth={0.04} />
            <MaskedText x={loa + 4.5} y={0} fill="#94A3B8" fontSize={0.6} transform={`rotate(90, ${loa + 4.5}, 0)`}>
              B = {beam.toFixed(1)} m
            </MaskedText>
          </>
        )}

        {/* Title block */}
        <g transform={`translate(${loa - 20}, ${halfBeam + 1.2})`}>
          <rect x={0} y={0} width={22} height={5} fill="#0D1117" fillOpacity={0.95} stroke="#94A3B8" strokeWidth={0.06} />
          <line x1={0} y1={2.5} x2={22} y2={2.5} stroke="#94A3B8" strokeWidth={0.04} />
          <line x1={13} y1={0} x2={13} y2={5} stroke="#94A3B8" strokeWidth={0.04} />
          <text x={0.5} y={1.5} fill="#00D4FF" fontSize={0.55} fontWeight="bold">BARGEFORGE GA</text>
          <text x={0.5} y={2.2} fill="#94A3B8" fontSize={0.45}>BARGE DESIGN SYSTEM</text>
          <text x={13.5} y={1.5} fill="#94A3B8" fontSize={0.45}>Scale: Auto</text>
          <text x={13.5} y={2.2} fill="#94A3B8" fontSize={0.45}>{new Date().toLocaleDateString()}</text>
          <text x={0.5} y={3.8} fill="#94A3B8" fontSize={0.45}>B: {beam.toFixed(1)}m | framing: {specs.framingSystem}</text>
          <text x={13.5} y={3.8} fill="#00D4FF" fontSize={0.45}>
            {deckLevel === 'main' ? 'Main Deck Plan' : deckLevel === 'hold' ? 'Hold & Engines' : 'Bridge Deck Plan'}
          </text>
        </g>
      </svg>
    </div>
  );
}

const PlanView = React.memo(PlanViewComponent);
PlanView.displayName = 'PlanView';
export default PlanView;
