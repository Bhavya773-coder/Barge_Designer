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

function ProfileViewComponent({ geometry, specs, showGrid, showDimensions }: Props) {
  const { loa, depth, draft, collisionBulkhead } = specs;
  const {
    profileHull, profileFrames, profileBulkheads,
    freeboard, framePositions,
  } = geometry;

  const padLeft = 8;
  const padRight = 8;
  const padTop = 6;
  const padBottom = 6;
  const viewBoxW = loa + padLeft + padRight;
  const viewBoxH = depth + padTop + padBottom;
  const viewBox = `${-padLeft} ${-padTop} ${viewBoxW} ${viewBoxH}`;

  // Grid parameters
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
        {/* Grid pattern */}
        <pattern id="grid-major" width={gridMajor} height={gridMajor} patternUnits="userSpaceOnUse">
          <path d={`M ${gridMajor} 0 L 0 0 0 ${gridMajor}`} fill="none" stroke="rgba(100,116,139,0.12)" strokeWidth={0.08} />
        </pattern>
        <pattern id="grid-minor" width={gridMinor} height={gridMinor} patternUnits="userSpaceOnUse">
          <path d={`M ${gridMinor} 0 L 0 0 0 ${gridMinor}`} fill="none" stroke="rgba(100,116,139,0.05)" strokeWidth={0.04} />
        </pattern>
        {/* Arrow marker */}
        <marker id="arrow" viewBox="0 0 10 8" refX="10" refY="4" markerWidth="8" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 4 L 0 8 z" fill="#94A3B8" />
        </marker>
      </defs>

      {/* Background grid */}
      {showGrid && (
        <>
          <rect x={-padLeft} y={-padTop} width={viewBoxW} height={viewBoxH} fill="url(#grid-minor)" />
          <rect x={-padLeft} y={-padTop} width={viewBoxW} height={viewBoxH} fill="url(#grid-major)" />
        </>
      )}

      {/* Centerline (horizontal dash-dot at mid-depth) */}
      <line
        x1={0} y1={depth / 2} x2={loa} y2={depth / 2}
        stroke="#EF4444" strokeWidth={0.06} strokeDasharray="0.8,0.4,0.2,0.4"
      />

      {/* Keel line */}
      <line x1={0} y1={0} x2={loa} y2={0} stroke="#475569" strokeWidth={0.08} />

      {/* Hull outline */}
      <path d={pointsToPath(profileHull)} fill="none" stroke="#FFFFFF" strokeWidth={0.15} strokeLinejoin="round" />

      {/* Deck line */}
      <line x1={0} y1={depth} x2={loa} y2={depth} stroke="#E2E8F0" strokeWidth={0.12} />

      {/* Waterline */}
      <line
        x1={0} y1={draft} x2={loa} y2={draft}
        stroke="#00D4FF" strokeWidth={0.12} strokeDasharray="1,0.5"
      />

      {/* Frame lines */}
      {profileFrames.map((frame, i) => (
        <line
          key={`frame-${i}`}
          x1={frame[0].x} y1={frame[0].y} x2={frame[1].x} y2={frame[1].y}
          stroke="#475569" strokeWidth={0.06} strokeDasharray="0.4,0.2"
        />
      ))}

      {/* Bulkhead lines */}
      {profileBulkheads.map((bh, i) => (
        <line
          key={`bulkhead-${i}`}
          x1={bh[0].x} y1={bh[0].y} x2={bh[1].x} y2={bh[1].y}
          stroke="#F97316" strokeWidth={0.15}
        />
      ))}

      {/* ========== DIMENSION ANNOTATIONS ========== */}
      {showDimensions && (
        <>
          {/* LOA dimension - above deck */}
          <line x1={0} y1={depth + 2.5} x2={loa} y2={depth + 2.5} stroke="#94A3B8" strokeWidth={0.06} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
          <line x1={0} y1={depth + 0.3} x2={0} y2={depth + 2.7} stroke="#94A3B8" strokeWidth={0.04} />
          <line x1={loa} y1={depth + 0.3} x2={loa} y2={depth + 2.7} stroke="#94A3B8" strokeWidth={0.04} />
          <text x={loa / 2} y={depth + 3.6} textAnchor="middle" fill="#94A3B8" fontSize={0.65}>
            LOA = {loa.toFixed(1)} m
          </text>

          {/* Depth dimension - at stern */}
          <line x1={-3} y1={0} x2={-3} y2={depth} stroke="#94A3B8" strokeWidth={0.06} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
          <line x1={-3.3} y1={0} x2={-2.7} y2={0} stroke="#94A3B8" strokeWidth={0.04} />
          <line x1={-3.3} y1={depth} x2={-2.7} y2={depth} stroke="#94A3B8" strokeWidth={0.04} />
          <text x={-4.2} y={depth / 2} textAnchor="middle" fill="#94A3B8" fontSize={0.6} transform={`rotate(-90, -4.2, ${depth / 2})`}>
            D = {depth.toFixed(1)} m
          </text>

          {/* Draft dimension - at midship */}
          <line x1={loa / 2 - 4} y1={0} x2={loa / 2 - 4} y2={draft} stroke="#94A3B8" strokeWidth={0.06} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
          <line x1={loa / 2 - 4.3} y1={0} x2={loa / 2 - 3.7} y2={0} stroke="#94A3B8" strokeWidth={0.04} />
          <line x1={loa / 2 - 4.3} y1={draft} x2={loa / 2 - 3.7} y2={draft} stroke="#94A3B8" strokeWidth={0.04} />
          <text x={loa / 2 - 5.2} y={draft / 2} textAnchor="middle" fill="#00D4FF" fontSize={0.55} transform={`rotate(-90, ${loa / 2 - 5.2}, ${draft / 2})`}>
            d = {draft.toFixed(1)} m
          </text>

          {/* Freeboard label */}
          <text x={loa / 2 + 6} y={depth - freeboard / 2} textAnchor="middle" fill="#F97316" fontSize={0.55}>
            FB = {freeboard.toFixed(1)} m
          </text>

          {/* Frame spacing note */}
          {framePositions.length >= 2 && (
            <>
              <line x1={framePositions[0]} y1={-3} x2={framePositions[1]} y2={-3} stroke="#94A3B8" strokeWidth={0.05} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
              <text x={(framePositions[0] + framePositions[1]) / 2} y={-3.8} textAnchor="middle" fill="#94A3B8" fontSize={0.5}>
                {specs.frameSpacing} mm
              </text>
            </>
          )}

          {/* Collision bulkhead label */}
          <text x={collisionBulkhead} y={-1} textAnchor="middle" fill="#F97316" fontSize={0.55}>
            COLL. BHD @ {collisionBulkhead.toFixed(1)} m
          </text>
        </>
      )}

      {/* Title block */}
      <g transform={`translate(${loa - 18}, ${depth + 0.5})`}>
        <rect x={0} y={0} width={20} height={5} fill="#0D1117" fillOpacity={0.9} stroke="#94A3B8" strokeWidth={0.06} />
        <line x1={0} y1={2.5} x2={20} y2={2.5} stroke="#94A3B8" strokeWidth={0.04} />
        <line x1={12} y1={0} x2={12} y2={5} stroke="#94A3B8" strokeWidth={0.04} />
        <text x={0.5} y={1.5} fill="#94A3B8" fontSize={0.55}>BARGEFORGE AI</text>
        <text x={0.5} y={2.2} fill="#94A3B8" fontSize={0.45}>BARGE DESIGN SYSTEM</text>
        <text x={12.5} y={1.5} fill="#94A3B8" fontSize={0.45}>Scale: Auto</text>
        <text x={12.5} y={2.2} fill="#94A3B8" fontSize={0.45}>{new Date().toLocaleDateString()}</text>
        <text x={0.5} y={4} fill="#94A3B8" fontSize={0.45}>LOA: {loa.toFixed(1)} m</text>
        <text x={12.5} y={4} fill="#94A3B8" fontSize={0.45}>Profile View</text>
      </g>
    </svg>
  );
}

const ProfileView = React.memo(ProfileViewComponent);
ProfileView.displayName = 'ProfileView';
export default ProfileView;
