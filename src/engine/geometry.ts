import type { BargeSpecs, BargeGeometry, Point } from './types';

/**
 * Core AI Geometry Engine
 * Takes BargeSpecs and computes complete BargeGeometry for all 3 views
 */
export function computeGeometry(specs: BargeSpecs): BargeGeometry {
  const {
    loa, beam, depth, draft,
    bowShape, bowRakeLength,
    sternShape, sternRakeLength,
    bottomProfile, vBottomAngle,
    transverseBulkheads, longitudinalBulkheads,
    collisionBulkhead, frameSpacing, framingSystem,
    manholes, hatches, mooringGear, spudWells,
    bargeType,
  } = specs;

  // ============ COMPUTED VALUES ============
  const freeboard = depth - draft;

  // Cargo volume factor based on barge type
  const cargoFactors: Record<string, number> = {
    deck: 0.6,
    hopper: 0.75,
    tank: 0.85,
    split_hopper: 0.72,
    spud: 0.3,
  };
  const cargoVolume = loa * beam * depth * (cargoFactors[bargeType] || 0.6);

  // Lightship weight estimate (tons)
  const lightshipWeight = loa * beam * depth * 0.15;

  // ============ FRAME POSITIONS ============
  const frameSpacingM = frameSpacing / 1000; // Convert mm to m
  const numFrames = Math.max(2, Math.floor((loa - collisionBulkhead) / frameSpacingM));
  const framePositions: number[] = [];

  // Collision bulkhead is the first frame position
  if (collisionBulkhead > 0 && collisionBulkhead < loa) {
    framePositions.push(collisionBulkhead);
  }

  // Remaining frames spaced evenly
  for (let i = 1; i <= numFrames; i++) {
    const pos = collisionBulkhead + i * frameSpacingM;
    if (pos < loa - 0.5 && !framePositions.includes(pos)) {
      framePositions.push(pos);
    }
  }

  // Sort frame positions
  framePositions.sort((a, b) => a - b);

  // ============ PROFILE VIEW (Side View) ============

  // Keel line: Y=0, from x=0 to x=LOA with bottom profile
  const profileKeel: Point[] = [{ x: 0, y: 0 }];

  // For V-bottom, add center point rise
  if (bottomProfile === 'v_bottom' && vBottomAngle > 0) {
    const vRise = (beam / 2) * Math.tan((vBottomAngle * Math.PI) / 180);
    profileKeel.push({ x: loa / 2, y: vRise });
  }

  profileKeel.push({ x: loa, y: 0 });

  // Deck line: Y=depth, from stern to bow
  const profileDeck: Point[] = [];

  // Stern modifications
  let sternDeckX = 0;
  if (sternShape === 'raked' && sternRakeLength > 0) {
    sternDeckX = sternRakeLength;
    profileDeck.push({ x: sternDeckX, y: depth });
  } else if (sternShape === 'skeg') {
    const skegLength = loa * 0.05;
    profileDeck.push({ x: -skegLength, y: 0 });
    profileDeck.push({ x: 0, y: 0 });
    sternDeckX = 0;
  }

  // Main deck
  profileDeck.push({ x: sternDeckX, y: depth });

  // Bow modifications
  if (bowShape === 'raked' && bowRakeLength > 0) {
    const rakeStartX = loa - bowRakeLength;
    profileDeck.push({ x: rakeStartX, y: depth });
    // Raked bow: deck line continues to bow at height
  } else {
    profileDeck.push({ x: loa, y: depth });
  }

  // Hull outline for profile view (complete polygon)
  const profileHull: Point[] = [];

  // Start at stern keel
  if (sternShape === 'skeg') {
    const skegLength = loa * 0.05;
    profileHull.push({ x: -skegLength, y: 0 });
  }
  profileHull.push({ x: 0, y: 0 });

  // Stern shape
  if (sternShape === 'raked' && sternRakeLength > 0) {
    profileHull.push({ x: sternRakeLength, y: depth });
  } else if (sternShape === 'square') {
    profileHull.push({ x: 0, y: depth });
  }

  // Deck to bow
  if (bowShape === 'raked' && bowRakeLength > 0) {
    const rakeStartX = loa - bowRakeLength;
    profileHull.push({ x: rakeStartX, y: depth });

    // Raked bow profile: deck at LOA-rakeLength to keel at LOA
    const rakeSteps = 8;
    for (let i = 1; i <= rakeSteps; i++) {
      const t = i / rakeSteps;
      const rakeX = rakeStartX + t * bowRakeLength;
      const rakeY = depth * (1 - t);
      profileHull.push({ x: rakeX, y: rakeY });
    }
  } else if (bowShape === 'spoon') {
    profileHull.push({ x: loa - 2, y: depth });
    // Quadratic Bezier for spoon bow
    const cpX = loa + bowRakeLength * 0.3;
    const cpY = depth * 0.3;
    const steps = 8;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const bx = (loa - 2) * (1 - t) * (1 - t) + 2 * cpX * t * (1 - t) + loa * t * t;
      const by = depth * (1 - t) * (1 - t) + 2 * cpY * t * (1 - t) + 0 * t * t;
      profileHull.push({ x: bx, y: by });
    }
  } else {
    profileHull.push({ x: loa, y: depth });
  }

  // Bow to keel
  profileHull.push({ x: loa, y: 0 });

  // Close hull back to stern
  if (sternShape === 'square') {
    profileHull.push({ x: 0, y: 0 });
  } else if (sternShape === 'raked') {
    profileHull.push({ x: 0, y: 0 });
  }

  // Waterline: Y=draft, horizontal
  const profileWaterline: Point[] = [
    { x: 0, y: draft },
    { x: loa, y: draft },
  ];

  // Centerline: horizontal at mid-depth
  const midDepth = depth / 2;
  const profileCenterline: Point[] = [
    { x: 0, y: midDepth },
    { x: loa, y: midDepth },
  ];

  // Frame lines: vertical lines at each frame position
  const profileFrames: Point[][] = framePositions.map((fx) => [
    { x: fx, y: 0 },
    { x: fx, y: depth },
  ]);

  // Bulkhead lines: vertical lines at bulkhead positions
  const allBulkheadPositions = [collisionBulkhead, ...transverseBulkheads.filter(
    (b) => b !== collisionBulkhead
  )];
  const profileBulkheads: Point[][] = allBulkheadPositions.map((bx) => [
    { x: bx, y: 0 },
    { x: bx, y: depth },
  ]);

  // ============ PLAN VIEW (Top View) ============

  // Deck outline: rectangle with possible bow modifications
  const planHull: Point[] = [];

  if (bowShape === 'raked') {
    // Slightly tapered bow
    const rakeStartX = loa - bowRakeLength;
    const taperWidth = beam * 0.95;
    planHull.push({ x: 0, y: -beam / 2 });
    planHull.push({ x: 0, y: beam / 2 });
    planHull.push({ x: rakeStartX, y: beam / 2 });
    // Taper to bow
    planHull.push({ x: loa, y: taperWidth / 2 });
    planHull.push({ x: loa, y: -taperWidth / 2 });
    planHull.push({ x: rakeStartX, y: -beam / 2 });
    planHull.push({ x: 0, y: -beam / 2 });
  } else if (bowShape === 'spoon') {
    // Rounded bow
    const bowRadius = bowRakeLength || 2;
    planHull.push({ x: 0, y: -beam / 2 });
    planHull.push({ x: 0, y: beam / 2 });
    planHull.push({ x: loa - bowRadius, y: beam / 2 });
    // Arc for spoon bow
    const steps = 8;
    for (let i = 0; i <= steps; i++) {
      const angle = (Math.PI / 2) * (i / steps);
      const arcX = loa - bowRadius + bowRadius * Math.sin(angle);
      const arcY = (beam / 2) * Math.cos(angle);
      planHull.push({ x: arcX, y: arcY });
    }
    for (let i = steps; i >= 0; i--) {
      const angle = (Math.PI / 2) * (i / steps);
      const arcX = loa - bowRadius + bowRadius * Math.sin(angle);
      const arcY = -(beam / 2) * Math.cos(angle);
      planHull.push({ x: arcX, y: arcY });
    }
    planHull.push({ x: loa - bowRadius, y: -beam / 2 });
    planHull.push({ x: 0, y: -beam / 2 });
  } else {
    // Simple rectangle
    planHull.push({ x: 0, y: -beam / 2 });
    planHull.push({ x: 0, y: beam / 2 });
    planHull.push({ x: loa, y: beam / 2 });
    planHull.push({ x: loa, y: -beam / 2 });
    planHull.push({ x: 0, y: -beam / 2 });
  }

  // Frame lines on plan
  const planFrames: Point[][] = framePositions.map((fx) => [
    { x: fx, y: -beam / 2 },
    { x: fx, y: beam / 2 },
  ]);

  // Bulkhead lines on plan
  const planBulkheads: Point[][] = allBulkheadPositions.map((bx) => [
    { x: bx, y: -beam / 2 },
    { x: bx, y: beam / 2 },
  ]);

  // Longitudinal bulkhead lines on plan
  const planLongitudinalBulkheads: Point[][] = longitudinalBulkheads.map((by) => [
    { x: 0, y: by },
    { x: loa, y: by },
  ]);

  // Combine transverse and longitudinal bulkheads for plan
  const allPlanBulkheads = [...planBulkheads, ...planLongitudinalBulkheads];

  // Hatches on plan: rectangles at positions
  const planHatches: Point[][] = hatches.map((h) => {
    const hw = h.length / 2;
    const hh = h.width / 2;
    return [
      { x: h.x - hw, y: h.y - hh },
      { x: h.x - hw, y: h.y + hh },
      { x: h.x + hw, y: h.y + hh },
      { x: h.x + hw, y: h.y - hh },
      { x: h.x - hw, y: h.y - hh },
    ];
  });

  // ============ CROSS-SECTION VIEW (Beam x Depth) ============

  // Cross-section outline
  const sectionHull: Point[] = [];
  const halfBeam = beam / 2;

  if (bottomProfile === 'v_bottom' && vBottomAngle > 0) {
    // V-bottom cross-section
    const vRise = halfBeam * Math.tan((vBottomAngle * Math.PI) / 180);
    sectionHull.push({ x: -halfBeam, y: vRise });
    sectionHull.push({ x: 0, y: 0 });
    sectionHull.push({ x: halfBeam, y: vRise });
  } else {
    // Flat bottom
    sectionHull.push({ x: -halfBeam, y: 0 });
    sectionHull.push({ x: halfBeam, y: 0 });
  }

  sectionHull.push({ x: halfBeam, y: depth });
  sectionHull.push({ x: -halfBeam, y: depth });
  sectionHull.push({ x: -halfBeam, y: bottomProfile === 'v_bottom' ? halfBeam * Math.tan((vBottomAngle * Math.PI) / 180) : 0 });

  // Frame lines in cross-section
  let sectionFrames: Point[][] = [];
  if (framingSystem === 'transverse') {
    // Horizontal frame lines
    const numFrameLines = Math.max(2, Math.floor(depth / frameSpacingM));
    sectionFrames = Array.from({ length: numFrameLines + 1 }, (_, i) => {
      const fy = (i / numFrameLines) * depth;
      return [
        { x: -halfBeam, y: fy },
        { x: halfBeam, y: fy },
      ];
    });
  } else {
    // Longitudinal: vertical frame lines across beam
    const numFrameLines = Math.max(2, Math.floor(beam / frameSpacingM));
    sectionFrames = Array.from({ length: numFrameLines + 1 }, (_, i) => {
      const fx = -halfBeam + (i / numFrameLines) * beam;
      return [
        { x: fx, y: 0 },
        { x: fx, y: depth },
      ];
    });
  }

  // Bulkhead lines in cross-section (horizontal lines for transverse bulkheads)
  const sectionBulkheads: Point[][] = [];

  // Longitudinal bulkheads as vertical lines in cross-section
  longitudinalBulkheads.forEach((lb) => {
    sectionBulkheads.push([
      { x: lb, y: 0 },
      { x: lb, y: depth },
    ]);
  });

  // Tank divisions from longitudinal bulkheads
  const sectionTanks: Point[][] = [];
  if (longitudinalBulkheads.length > 0) {
    const allDivisions = [-halfBeam, ...longitudinalBulkheads.sort((a, b) => a - b), halfBeam];
    for (let i = 0; i < allDivisions.length - 1; i++) {
      const x1 = allDivisions[i];
      const x2 = allDivisions[i + 1];
      sectionTanks.push([
        { x: x1, y: 0 },
        { x: x2, y: 0 },
        { x: x2, y: depth },
        { x: x1, y: depth },
        { x: x1, y: 0 },
      ]);
    }
  }

  // Midship cross-section
  const midshipSection = [...sectionHull];

  return {
    profileHull,
    profileDeck,
    profileKeel,
    profileWaterline,
    profileFrames,
    profileBulkheads,
    profileCenterline,

    planHull,
    planHatches,
    planManholes: manholes.map((m) => ({ x: m.x, y: m.y })),
    planMooring: mooringGear.map((m) => ({ x: m.x, y: m.y })),
    planSpudWells: spudWells.map((s) => ({ x: s.x, y: s.y })),
    planFrames,
    planBulkheads: allPlanBulkheads,

    sectionHull,
    sectionFrames,
    sectionBulkheads,
    sectionTanks,

    freeboard,
    midshipSection,
    lightshipWeight,
    cargoVolume,
    framePositions,
  };
}
