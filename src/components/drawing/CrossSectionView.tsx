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

/**
 * Helper component to draw text with an automatic background knockout mask
 * to prevent overlap with drawing lines.
 */
function MaskedText({ x, y, children, fill, fontSize, textAnchor = 'middle', transform }: {
  x: number;
  y: number;
  children: React.ReactNode;
  fill: string;
  fontSize: number;
  textAnchor?: 'start' | 'middle' | 'end';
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
      <text x={x} y={y} textAnchor={textAnchor} fill={fill} fontSize={fontSize}>
        {children}
      </text>
    </g>
  );
}

/**
 * Cross-Section View — GA plan detail level.
 * Features: Double bottom plating, side frame girders, bilge corner brackets,
 * deck brackets, tank compartment division outlines, and text knockouts.
 */
function CrossSectionViewComponent({ geometry, specs, showGrid, showDimensions }: Props) {
  const { beam, depth, draft, framingSystem, frameSpacing } = specs;
  const {
    sectionHull, sectionFrames, sectionBulkheads, sectionTanks,
    sectionDoubleBottom, sectionBrackets, sectionGirders,
    freeboard,
  } = geometry;

  const halfBeam = beam / 2;
  const padLeft = 6;
  const padRight = 6;
  const padTop = 4;
  const padBottom = 6;
  const viewBoxW = beam + padLeft + padRight;
  const viewBoxH = depth + padTop + padBottom;
  const viewBox = `${-halfBeam - padLeft} ${-(depth + padTop)} ${viewBoxW} ${viewBoxH}`;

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
        <pattern id="tank-hatch" width={0.25} height={0.25} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={0.25} stroke="#475569" strokeWidth={0.03} opacity={0.4} />
        </pattern>
      </defs>

      {/* Background grid */}
      {showGrid && (
        <>
          <rect x={-halfBeam - padLeft} y={-(depth + padTop)} width={viewBoxW} height={viewBoxH} fill="url(#section-grid-minor)" />
          <rect x={-halfBeam - padLeft} y={-(depth + padTop)} width={viewBoxW} height={viewBoxH} fill="url(#section-grid-major)" />
        </>
      )}

      {/* Drawing group — flipped Y so keel (Y=0) is at bottom */}
      <g transform="scale(1,-1)">
        {/* Centerline */}
        <line x1={0} y1={0} x2={0} y2={depth} stroke="#EF4444" strokeWidth={0.06} strokeDasharray="0.8,0.4,0.2,0.4" />

        {/* Tank division hatching */}
        {sectionTanks.map((tank, i) => (
          <path key={`tank-${i}`} d={pointsToPath(tank)} fill="url(#tank-hatch)" stroke="none" />
        ))}

        {/* Double Bottom plating */}
        {sectionDoubleBottom.length > 0 && (
          <line x1={sectionDoubleBottom[0].x} y1={sectionDoubleBottom[0].y} x2={sectionDoubleBottom[1].x} y2={sectionDoubleBottom[1].y} stroke="#FFFFFF" strokeWidth={0.1} />
        )}

        {/* Structural corner brackets */}
        {sectionBrackets.map((bracket, i) => (
          <path key={`bracket-${i}`} d={pointsToPath(bracket)} fill="#1A2332" stroke="#FFFFFF" strokeWidth={0.08} />
        ))}

        {/* Longitudinal deck girders */}
        {sectionGirders.map((girder, i) => (
          <path key={`girder-${i}`} d={pointsToPath(girder)} fill="#111827" stroke="#94A3B8" strokeWidth={0.06} />
        ))}

        {/* Section hull outline */}
        <path d={pointsToPath(sectionHull)} fill="none" stroke="#FFFFFF" strokeWidth={0.15} strokeLinejoin="round" />

        {/* Deck line */}
        <line x1={-halfBeam} y1={depth} x2={halfBeam} y2={depth} stroke="#E2E8F0" strokeWidth={0.12} />

        {/* Keel line */}
        <line x1={-halfBeam} y1={0} x2={halfBeam} y2={0} stroke="#475569" strokeWidth={0.08} />

        {/* Waterline */}
        <line x1={-halfBeam} y1={draft} x2={halfBeam} y2={draft} stroke="#00D4FF" strokeWidth={0.12} strokeDasharray="0.8,0.4" />

        {/* Frame profile lines */}
        {sectionFrames.map((frame, i) => (
          <line
            key={`sec-frame-${i}`}
            x1={frame[0].x} y1={frame[0].y} x2={frame[1].x} y2={frame[1].y}
            stroke="#475569" strokeWidth={0.06} strokeDasharray="0.3,0.15"
          />
        ))}

        {/* Bulkheads */}
        {sectionBulkheads.map((bh, i) => (
          <line
            key={`sec-bhd-${i}`}
            x1={bh[0].x} y1={bh[0].y} x2={bh[1].x} y2={bh[1].y}
            stroke="#F97316" strokeWidth={0.12}
          />
        ))}
      </g>

      {/* ========== DIMENSIONS (screen coordinates, unflipped) ========== */}
      {showDimensions && (
        <>
          {/* Beam dimension */}
          <line x1={-halfBeam} y1={3.2} x2={halfBeam} y2={3.2} stroke="#94A3B8" strokeWidth={0.06} markerStart="url(#section-arrow)" markerEnd="url(#section-arrow)" />
          <line x1={-halfBeam} y1={0.2} x2={-halfBeam} y2={3.5} stroke="#94A3B8" strokeWidth={0.04} />
          <line x1={halfBeam} y1={0.2} x2={halfBeam} y2={3.5} stroke="#94A3B8" strokeWidth={0.04} />
          <MaskedText x={0} y={4.2} fill="#94A3B8" fontSize={0.55}>
            B = {beam.toFixed(1)} m
          </MaskedText>

          {/* Depth dimension */}
          <line x1={halfBeam + 3} y1={0} x2={halfBeam + 3} y2={-depth} stroke="#94A3B8" strokeWidth={0.06} markerStart="url(#section-arrow)" markerEnd="url(#section-arrow)" />
          <line x1={halfBeam + 2.7} y1={0} x2={halfBeam + 3.3} y2={0} stroke="#94A3B8" strokeWidth={0.04} />
          <line x1={halfBeam + 2.7} y1={-depth} x2={halfBeam + 3.3} y2={-depth} stroke="#94A3B8" strokeWidth={0.04} />
          <MaskedText x={halfBeam + 4.2} y={-depth / 2} fill="#94A3B8" fontSize={0.55} transform={`rotate(90, ${halfBeam + 4.2}, ${-depth / 2})`}>
            D = {depth.toFixed(1)} m
          </MaskedText>

          {/* Draft dimension */}
          <line x1={-halfBeam - 3} y1={0} x2={-halfBeam - 3} y2={-draft} stroke="#94A3B8" strokeWidth={0.06} markerStart="url(#section-arrow)" markerEnd="url(#section-arrow)" />
          <line x1={-halfBeam - 3.3} y1={0} x2={-halfBeam - 2.7} y2={0} stroke="#94A3B8" strokeWidth={0.04} />
          <line x1={-halfBeam - 3.3} y1={-draft} x2={-halfBeam - 2.7} y2={-draft} stroke="#94A3B8" strokeWidth={0.04} />
          <MaskedText x={-halfBeam - 4.2} y={-draft / 2} fill="#00D4FF" fontSize={0.5} transform={`rotate(-90, ${-halfBeam - 4.2}, ${-draft / 2})`}>
            d = {draft.toFixed(1)} m
          </MaskedText>

          {/* Freeboard */}
          <MaskedText x={-1.5} y={-(depth - freeboard / 2)} textAnchor="end" fill="#F97316" fontSize={0.55}>
            FB = {freeboard.toFixed(1)} m
          </MaskedText>

          {/* Frame spacing note */}
          <MaskedText x={0} y={-(depth + 1.5)} fill="#94A3B8" fontSize={0.45}>
            {framingSystem.toUpperCase()} framing @ {frameSpacing} mm
          </MaskedText>
        </>
      )}

      {/* Title block (moved to top-right of the viewport to prevent overlap with bottom dimension line) */}
      <g transform={`translate(${halfBeam - 3.5}, ${-(depth + padTop) + 0.5})`}>
        <rect x={0} y={0} width={9} height={3.5} fill="#0D1117" fillOpacity={0.95} stroke="#94A3B8" strokeWidth={0.06} />
        <line x1={0} y1={1.75} x2={9} y2={1.75} stroke="#94A3B8" strokeWidth={0.04} />
        <text x={0.5} y={1.1} fill="#00D4FF" fontSize={0.45} fontWeight="bold">BARGEFORGE GA</text>
        <text x={0.5} y={2.8} fill="#94A3B8" fontSize={0.35}>Section View</text>
      </g>
    </svg>
  );
}

const CrossSectionView = React.memo(CrossSectionViewComponent);
CrossSectionView.displayName = 'CrossSectionView';
export default CrossSectionView;
