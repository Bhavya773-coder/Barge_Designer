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

function CrossSectionViewComponent({ geometry, specs, showGrid, showDimensions }: Props) {
  const { beam, depth, draft, framingSystem, frameSpacing } = specs;
  const {
    sectionHull, sectionFrames, sectionBulkheads, sectionTanks,
    freeboard,
  } = geometry;

  const halfBeam = beam / 2;
  const padLeft = 6;
  const padRight = 6;
  const padTop = 4;
  const padBottom = 4;
  const viewBoxW = beam + padLeft + padRight;
  const viewBoxH = depth + padTop + padBottom;
  const viewBox = `${-halfBeam - padLeft} ${-padTop} ${viewBoxW} ${viewBoxH}`;

  const gridMajor = 2;
  const gridMinor = 0.5;

  return (
    <svg
      viewBox={viewBox}
      className="w-full h-full"
      preserveAspectRatio="xMidYMid meet"
      style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace" }}
    >
      <defs>
        <pattern id="section-grid-major" width={gridMajor} height={gridMajor} patternUnits="userSpaceOnUse">
          <path d={`M ${gridMajor} 0 L 0 0 0 ${gridMajor}`} fill="none" stroke="rgba(100,116,139,0.12)" strokeWidth={0.06} />
        </pattern>
        <pattern id="section-grid-minor" width={gridMinor} height={gridMinor} patternUnits="userSpaceOnUse">
          <path d={`M ${gridMinor} 0 L 0 0 0 ${gridMinor}`} fill="none" stroke="rgba(100,116,139,0.05)" strokeWidth={0.03} />
        </pattern>
        <marker id="section-arrow" viewBox="0 0 10 8" refX="10" refY="4" markerWidth="8" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 4 L 0 8 z" fill="#94A3B8" />
        </marker>
        {/* Tank hatching */}
        <pattern id="tank-hatch" width={0.25} height={0.25} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={0.25} stroke="#475569" strokeWidth={0.03} opacity={0.4} />
        </pattern>
      </defs>

      {/* Background grid */}
      {showGrid && (
        <>
          <rect x={-halfBeam - padLeft} y={-padTop} width={viewBoxW} height={viewBoxH} fill="url(#section-grid-minor)" />
          <rect x={-halfBeam - padLeft} y={-padTop} width={viewBoxW} height={viewBoxH} fill="url(#section-grid-major)" />
        </>
      )}

      {/* Centerline (vertical dash-dot at X=0) */}
      <line x1={0} y1={0} x2={0} y2={depth} stroke="#EF4444" strokeWidth={0.06} strokeDasharray="0.8,0.4,0.2,0.4" />

      {/* Tank hatching */}
      {sectionTanks.map((tank, i) => (
        <path key={`tank-${i}`} d={pointsToPath(tank)} fill="url(#tank-hatch)" stroke="none" />
      ))}

      {/* Section hull outline */}
      <path d={pointsToPath(sectionHull)} fill="none" stroke="#FFFFFF" strokeWidth={0.15} strokeLinejoin="round" />

      {/* Deck line */}
      <line x1={-halfBeam} y1={depth} x2={halfBeam} y2={depth} stroke="#E2E8F0" strokeWidth={0.12} />

      {/* Keel line */}
      <line x1={-halfBeam} y1={0} x2={halfBeam} y2={0} stroke="#475569" strokeWidth={0.08} />

      {/* Waterline */}
      <line x1={-halfBeam} y1={draft} x2={halfBeam} y2={draft} stroke="#00D4FF" strokeWidth={0.12} strokeDasharray="0.8,0.4" />

      {/* Frame lines */}
      {sectionFrames.map((frame, i) => (
        <line
          key={`sec-frame-${i}`}
          x1={frame[0].x} y1={frame[0].y} x2={frame[1].x} y2={frame[1].y}
          stroke="#475569" strokeWidth={0.06} strokeDasharray="0.3,0.15"
        />
      ))}

      {/* Bulkhead lines */}
      {sectionBulkheads.map((bh, i) => (
        <line
          key={`sec-bhd-${i}`}
          x1={bh[0].x} y1={bh[0].y} x2={bh[1].x} y2={bh[1].y}
          stroke="#F97316" strokeWidth={0.12}
        />
      ))}

      {/* ========== DIMENSIONS ========== */}
      {showDimensions && (
        <>
          {/* Beam dimension */}
          <line x1={-halfBeam} y1={depth + 2.5} x2={halfBeam} y2={depth + 2.5} stroke="#94A3B8" strokeWidth={0.06} markerStart="url(#section-arrow)" markerEnd="url(#section-arrow)" />
          <line x1={-halfBeam} y1={depth + 0.2} x2={-halfBeam} y2={depth + 2.7} stroke="#94A3B8" strokeWidth={0.04} />
          <line x1={halfBeam} y1={depth + 0.2} x2={halfBeam} y2={depth + 2.7} stroke="#94A3B8" strokeWidth={0.04} />
          <text x={0} y={depth + 3.5} textAnchor="middle" fill="#94A3B8" fontSize={0.55}>
            B = {beam.toFixed(1)} m
          </text>

          {/* Depth dimension */}
          <line x1={halfBeam + 3} y1={0} x2={halfBeam + 3} y2={depth} stroke="#94A3B8" strokeWidth={0.06} markerStart="url(#section-arrow)" markerEnd="url(#section-arrow)" />
          <line x1={halfBeam + 2.7} y1={0} x2={halfBeam + 3.3} y2={0} stroke="#94A3B8" strokeWidth={0.04} />
          <line x1={halfBeam + 2.7} y1={depth} x2={halfBeam + 3.3} y2={depth} stroke="#94A3B8" strokeWidth={0.04} />
          <text x={halfBeam + 4.2} y={depth / 2} textAnchor="middle" fill="#94A3B8" fontSize={0.55} transform={`rotate(90, ${halfBeam + 4.2}, ${depth / 2})`}>
            D = {depth.toFixed(1)} m
          </text>

          {/* Draft dimension */}
          <line x1={-halfBeam - 3} y1={0} x2={-halfBeam - 3} y2={draft} stroke="#94A3B8" strokeWidth={0.06} markerStart="url(#section-arrow)" markerEnd="url(#section-arrow)" />
          <line x1={-halfBeam - 3.3} y1={0} x2={-halfBeam - 2.7} y2={0} stroke="#94A3B8" strokeWidth={0.04} />
          <line x1={-halfBeam - 3.3} y1={draft} x2={-halfBeam - 2.7} y2={draft} stroke="#94A3B8" strokeWidth={0.04} />
          <text x={-halfBeam - 4.2} y={draft / 2} textAnchor="middle" fill="#00D4FF" fontSize={0.5} transform={`rotate(-90, ${-halfBeam - 4.2}, ${draft / 2})`}>
            d = {draft.toFixed(1)} m
          </text>

          {/* Freeboard */}
          <text x={1.5} y={depth - freeboard / 2} textAnchor="start" fill="#F97316" fontSize={0.5}>
            FB = {freeboard.toFixed(1)} m
          </text>

          {/* Frame spacing note */}
          <text x={0} y={-1.5} textAnchor="middle" fill="#475569" fontSize={0.45}>
            {framingSystem === 'transverse' ? 'Transverse' : 'Longitudinal'} framing @ {frameSpacing} mm
          </text>
        </>
      )}

      {/* Title block */}
      <g transform={`translate(${halfBeam - 14}, ${depth - 5.5})`}>
        <rect x={0} y={0} width={18} height={5} fill="#0D1117" fillOpacity={0.9} stroke="#94A3B8" strokeWidth={0.06} />
        <line x1={0} y1={2.5} x2={18} y2={2.5} stroke="#94A3B8" strokeWidth={0.04} />
        <line x1={10} y1={0} x2={10} y2={5} stroke="#94A3B8" strokeWidth={0.04} />
        <text x={0.5} y={1.5} fill="#94A3B8" fontSize={0.5}>BARGEFORGE AI</text>
        <text x={0.5} y={2.2} fill="#94A3B8" fontSize={0.4}>BARGE DESIGN SYSTEM</text>
        <text x={10.5} y={1.5} fill="#94A3B8" fontSize={0.4}>Scale: Auto</text>
        <text x={10.5} y={2.2} fill="#94A3B8" fontSize={0.4}>{new Date().toLocaleDateString()}</text>
        <text x={0.5} y={4} fill="#94A3B8" fontSize={0.4}>Midship Section</text>
        <text x={10.5} y={4} fill="#94A3B8" fontSize={0.4}>D: {depth.toFixed(1)} m</text>
      </g>
    </svg>
  );
}

const CrossSectionView = React.memo(CrossSectionViewComponent);
CrossSectionView.displayName = 'CrossSectionView';
export default CrossSectionView;
