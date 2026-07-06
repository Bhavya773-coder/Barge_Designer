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
 * Profile View — GA plan detail level.
 * Features: Bulwark, fendering, accommodations deckhouse tier, wheelhouse tier,
 * funnel, winches, correct raked bow/stern shapes, and skeg fin.
 */
function ProfileViewComponent({ geometry, specs, showGrid, showDimensions }: Props) {
  const { loa, depth, draft, collisionBulkhead } = specs;
  const {
    profileHull, profileFrames, profileBulkheads,
    profileBulwark, profileFenders, profileSuperstructure,
    profileWindows, profileFunnel, profileWinches,
    freeboard, framePositions,
  } = geometry;

  const padLeft = 8;
  const padRight = 8;
  const padTop = 8;
  const padBottom = 8;
  const viewBoxW = loa + padLeft + padRight;
  const viewBoxH = depth + padTop + padBottom;
  
  const maxDrawHeight = depth + 6.0;
  const viewBoxY = -(maxDrawHeight + padTop - depth - 2);
  const viewBox = `${-padLeft} ${viewBoxY} ${viewBoxW} ${viewBoxH + 4}`;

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
        {/* Winch drum hatching */}
        <pattern id="drum-hatch" width={0.15} height={0.15} patternUnits="userSpaceOnUse" patternTransform="rotate(90)">
          <line x1={0} y1={0} x2={0} y2={0.15} stroke="#64748B" strokeWidth={0.03} />
        </pattern>
      </defs>

      {/* Background grid */}
      {showGrid && (
        <>
          <rect x={-padLeft} y={viewBoxY} width={viewBoxW} height={viewBoxH + 4} fill="url(#grid-minor)" />
          <rect x={-padLeft} y={viewBoxY} width={viewBoxW} height={viewBoxH + 4} fill="url(#grid-major)" />
        </>
      )}

      {/*
        Drawing group: flip Y-axis so Y increases upward.
        All coordinates use Y=0 for keel, Y=depth for deck.
        The transform scale(1,-1) flips everything, then we draw normally.
      */}
      <g transform="scale(1,-1)">
        {/* Centerline (horizontal dash-dot at mid-depth) */}
        <line
          x1={0} y1={depth / 2} x2={loa} y2={depth / 2}
          stroke="#EF4444" strokeWidth={0.05} strokeDasharray="0.8,0.4,0.2,0.4"
        />

        {/* Keel line */}
        <line x1={0} y1={0} x2={loa} y2={0} stroke="#475569" strokeWidth={0.08} />

        {/* Hull outline */}
        <path d={pointsToPath(profileHull)} fill="#111827" stroke="#FFFFFF" strokeWidth={0.15} strokeLinejoin="round" />

        {/* Bulwark safety rail */}
        <path d={pointsToPath(profileBulwark)} fill="none" stroke="#E2E8F0" strokeWidth={0.1} />

        {/* Fenders */}
        {profileFenders.map((f, i) => (
          <line key={`fender-${i}`} x1={f[0].x} y1={f[0].y} x2={f[1].x} y2={f[1].y} stroke="#00D4FF" strokeWidth={0.14} />
        ))}

        {/* Deckhouse / Superstructure */}
        {profileSuperstructure.map((tier, i) => (
          <path key={`tier-${i}`} d={pointsToPath(tier)} fill="#1A2332" stroke="#FFFFFF" strokeWidth={0.12} />
        ))}

        {/* Superstructure Windows */}
        {profileWindows.map((win, i) => (
          <path key={`win-${i}`} d={pointsToPath(win)} fill="#00D4FF" fillOpacity={0.15} stroke="#00D4FF" strokeWidth={0.08} />
        ))}

        {/* Funnel */}
        {profileFunnel.length > 0 && (
          <path d={pointsToPath(profileFunnel)} fill="#EF4444" stroke="#FFFFFF" strokeWidth={0.12} />
        )}

        {/* Winches */}
        {profileWinches.map((winch, i) => (
          <path key={`winch-${i}`} d={pointsToPath(winch)} fill="url(#drum-hatch)" stroke="#94A3B8" strokeWidth={0.08} />
        ))}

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
            stroke="#475569" strokeWidth={0.05} strokeDasharray="0.3,0.15"
          />
        ))}

        {/* Bulkhead lines */}
        {profileBulkheads.map((bh, i) => (
          <line
            key={`bulkhead-${i}`}
            x1={bh[0].x} y1={bh[0].y} x2={bh[1].x} y2={bh[1].y}
            stroke="#F97316" strokeWidth={0.14}
          />
        ))}
      </g>

      {/* ========== DIMENSION ANNOTATIONS (unflipped, in screen coords) ========== */}
      {showDimensions && (
        <>
          {/* LOA dimension — below hull (negative Y in screen) */}
          <line x1={0} y1={4.2} x2={loa} y2={4.2} stroke="#94A3B8" strokeWidth={0.06} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
          <line x1={0} y1={0.3} x2={0} y2={4.5} stroke="#94A3B8" strokeWidth={0.04} />
          <line x1={loa} y1={0.3} x2={loa} y2={4.5} stroke="#94A3B8" strokeWidth={0.04} />
          <MaskedText x={loa / 2} y={5.5} fill="#94A3B8" fontSize={0.65}>
            LOA = {loa.toFixed(1)} m
          </MaskedText>

          {/* Depth dimension — at stern (left side) */}
          <line x1={-3} y1={0} x2={-3} y2={-depth} stroke="#94A3B8" strokeWidth={0.06} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
          <line x1={-3.3} y1={0} x2={-2.7} y2={0} stroke="#94A3B8" strokeWidth={0.04} />
          <line x1={-3.3} y1={-depth} x2={-2.7} y2={-depth} stroke="#94A3B8" strokeWidth={0.04} />
          <MaskedText x={-4.5} y={-depth / 2} fill="#94A3B8" fontSize={0.6} transform={`rotate(-90, -4.5, ${-depth / 2})`}>
            D = {depth.toFixed(1)} m
          </MaskedText>

          {/* Draft dimension — at midship */}
          <line x1={loa / 2} y1={0} x2={loa / 2} y2={-draft} stroke="#94A3B8" strokeWidth={0.06} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
          <line x1={loa / 2 - 0.3} y1={0} x2={loa / 2 + 0.3} y2={0} stroke="#94A3B8" strokeWidth={0.04} />
          <line x1={loa / 2 - 0.3} y1={-draft} x2={loa / 2 + 0.3} y2={-draft} stroke="#94A3B8" strokeWidth={0.04} />
          <MaskedText x={loa / 2 - 1.2} y={-draft / 2} fill="#00D4FF" fontSize={0.55} transform={`rotate(-90, ${loa / 2 - 1.2}, ${-draft / 2})`}>
            d = {draft.toFixed(1)} m
          </MaskedText>

          {/* Freeboard label */}
          <MaskedText x={loa / 2 + 8} y={-(depth - freeboard / 2)} fill="#F97316" fontSize={0.55}>
            FB = {freeboard.toFixed(1)} m
          </MaskedText>

          {/* Waterline label */}
          <MaskedText x={loa + 2} y={-draft} textAnchor="start" fill="#00D4FF" fontSize={0.55}>
            WL (Draft)
          </MaskedText>

          {/* Frame spacing note (drawn near midship to avoid aft superstructure) */}
          {framePositions.length >= 2 && (
            <>
              {(() => {
                const midIdx = Math.floor(framePositions.length / 2);
                const f1 = framePositions[midIdx] || 25;
                const f2 = framePositions[midIdx + 1] || f1 + specs.frameSpacing / 1000;
                return (
                  <g>
                    <line x1={f1} y1={-(depth + 1.2)} x2={f2} y2={-(depth + 1.2)} stroke="#94A3B8" strokeWidth={0.05} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
                    <MaskedText x={(f1 + f2) / 2} y={-(depth + 1.8)} fill="#94A3B8" fontSize={0.5}>
                      {specs.frameSpacing} mm
                    </MaskedText>
                  </g>
                );
              })()}
            </>
          )}

          {/* Collision bulkhead label (drawn at the bow X: loa - collisionBulkhead) */}
          <line x1={loa - collisionBulkhead} y1={-(depth + 0.5)} x2={loa - collisionBulkhead} y2={-(depth + 2.0)} stroke="#F97316" strokeWidth={0.05} />
          <MaskedText x={loa - collisionBulkhead} y={-(depth + 2.5)} fill="#F97316" fontSize={0.55}>
            COLL. BHD = {collisionBulkhead.toFixed(1)} m
          </MaskedText>
        </>
      )}

      {/* Title block (dynamically placed to avoid superstructure at stern and collision bulkhead at bow) */}
      {(() => {
        const titleBlockX = specs.isSelfPropelled ? 22 : 2;
        const titleBlockY = viewBoxY + 1;
        return (
          <g transform={`translate(${titleBlockX}, ${titleBlockY})`}>
            <rect x={0} y={0} width={22} height={5} fill="#0D1117" fillOpacity={0.95} stroke="#94A3B8" strokeWidth={0.06} />
            <line x1={0} y1={2.5} x2={22} y2={2.5} stroke="#94A3B8" strokeWidth={0.04} />
            <line x1={13} y1={0} x2={13} y2={5} stroke="#94A3B8" strokeWidth={0.04} />
            <text x={0.5} y={1.5} fill="#00D4FF" fontSize={0.55} fontWeight="bold">BARGEFORGE GA</text>
            <text x={0.5} y={2.2} fill="#94A3B8" fontSize={0.45}>BARGE DESIGN SYSTEM</text>
            <text x={13.5} y={1.5} fill="#94A3B8" fontSize={0.45}>Scale: Auto</text>
            <text x={13.5} y={2.2} fill="#94A3B8" fontSize={0.45}>{new Date().toLocaleDateString()}</text>
            <text x={0.5} y={3.8} fill="#94A3B8" fontSize={0.45}>LOA: {loa.toFixed(1)}m | d: {draft.toFixed(1)}m | Δ: {geometry.displacement.toFixed(0)}t</text>
            <text x={13.5} y={3.8} fill="#00D4FF" fontSize={0.45}>Profile View</text>
          </g>
        );
      })()}
    </svg>
  );
}

const ProfileView = React.memo(ProfileViewComponent);
ProfileView.displayName = 'ProfileView';
export default ProfileView;
