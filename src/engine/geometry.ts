import type { BargeSpecs, BargeGeometry, Point } from './types';

/**
 * Core Geometry Engine
 * Takes BargeSpecs and computes complete BargeGeometry for all views,
 * including correct rake geometry, skeg outlines, double bottoms,
 * machinery, superstructure, and detailed GA plan elements.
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
    bargeType, isSelfPropelled,
  } = specs;

  // ============ BASIC HYDROSTATICS & RATIOS ============
  const freeboard = depth - draft;
  const lbRatio = beam > 0 ? loa / beam : 0;
  const bdRatio = depth > 0 ? beam / depth : 0;
  const ldRatio = depth > 0 ? loa / depth : 0;

  // Block Coefficient (Cb)
  const cbTable: Record<string, number> = {
    deck: 0.88,
    hopper: 0.82,
    tank: 0.90,
    split_hopper: 0.78,
    spud: 0.85,
  };
  const blockCoefficient = cbTable[bargeType] || 0.85;

  // Waterplane Coefficient (Cwp)
  const cwpTable: Record<string, number> = {
    deck: 0.92,
    hopper: 0.88,
    tank: 0.93,
    split_hopper: 0.85,
    spud: 0.90,
  };
  const waterplaneCoefficient = cwpTable[bargeType] || 0.90;

  const rhoSW = 1.025; // Seawater density t/m3
  const displacement = loa * beam * draft * blockCoefficient * rhoSW;
  const waterplaneArea = loa * beam * waterplaneCoefficient;
  const tpc = waterplaneArea * rhoSW / 100;
  const kb = draft / 2;

  // Transverse Stability (BM / GM)
  const iTransverse = (loa * Math.pow(beam, 3)) / 12;
  const displacedVolume = displacement / rhoSW;
  const bm = displacedVolume > 0 ? iTransverse / displacedVolume : 0;

  // Estimated Center of Gravity (KG)
  const kgFactors: Record<string, number> = {
    deck: 0.55,
    hopper: 0.45,
    tank: 0.48,
    split_hopper: 0.50,
    spud: 0.58,
  };
  const kg = depth * (kgFactors[bargeType] || 0.55);
  const gmEstimate = kb + bm - kg;

  // Longitudinal Stability & MCT
  const iLongitudinal = (beam * Math.pow(loa, 3)) / 12;
  const bmL = displacedVolume > 0 ? iLongitudinal / displacedVolume : 0;
  const gmL = kb + bmL - kg;
  const mct = loa > 0 ? (displacement * gmL) / (100 * loa) : 0;

  // Structural Steel & Lightship weight
  const steelFactors: Record<string, number> = {
    deck: 0.14,
    hopper: 0.17,
    tank: 0.18,
    split_hopper: 0.16,
    spud: 0.15,
  };
  const lightshipWeight = loa * beam * depth * (steelFactors[bargeType] || 0.15);
  const deadweightCapacity = Math.max(0, displacement - lightshipWeight);
  const cargoVolume = loa * beam * depth * 0.8; // Approximate volume
  const maxBendingMoment = (displacement * 9.81 * loa) / 16;

  // ============ FRAME POSITIONS ============
  const frameSpacingM = frameSpacing / 1000;
  const numFrames = Math.max(2, Math.floor((loa - collisionBulkhead) / frameSpacingM));
  const framePositions: number[] = [];

  // Collision bulkhead position is absolute from stern: loa - collisionBulkhead
  const actualCollBhdX = loa - collisionBulkhead;

  if (actualCollBhdX > 0 && actualCollBhdX < loa) {
    framePositions.push(actualCollBhdX);
  }
  for (let i = 1; i <= numFrames; i++) {
    const pos = i * frameSpacingM;
    if (pos < loa - 0.5 && !framePositions.includes(pos)) {
      framePositions.push(pos);
    }
  }
  framePositions.sort((a, b) => a - b);

  // ============ TANK VOLUMES ============
  const tankVolumes: number[] = [];
  const allBulkheadPositions = [actualCollBhdX, ...transverseBulkheads.filter(
    (b) => b !== collisionBulkhead && b !== actualCollBhdX
  )].sort((a, b) => a - b);

  if (allBulkheadPositions.length > 0) {
    const allPositions = [0, ...allBulkheadPositions, loa];
    for (let i = 0; i < allPositions.length - 1; i++) {
      const tankLength = allPositions[i + 1] - allPositions[i];
      const tankWidth = beam;
      tankVolumes.push(tankLength * tankWidth * depth * 0.95);
    }
  }

  // ============ PROFILE VIEW (Side View) ============

  // Skeg calculations
  const skegDepth = Math.min(1.2, draft * 0.35); // Max 1.2m depth
  const skegLength = Math.min(6, loa * 0.08);   // Max 6m length

  // 1. Keel line points
  const profileKeel: Point[] = [];
  if (sternShape === 'skeg') {
    profileKeel.push({ x: skegLength, y: 0 });
  } else if (sternShape === 'raked' && sternRakeLength > 0) {
    profileKeel.push({ x: sternRakeLength, y: 0 });
  } else {
    profileKeel.push({ x: 0, y: 0 });
  }

  if (bottomProfile === 'v_bottom' && vBottomAngle > 0) {
    const vRise = (beam / 2) * Math.tan((vBottomAngle * Math.PI) / 180);
    profileKeel.push({ x: loa / 2, y: vRise });
  }

  if (bowShape === 'raked' && bowRakeLength > 0) {
    profileKeel.push({ x: loa - bowRakeLength, y: 0 });
  } else {
    profileKeel.push({ x: loa, y: 0 });
  }

  // 2. Deck line points (deck goes all the way from x=0 to x=LOA)
  const profileDeck: Point[] = [
    { x: 0, y: depth },
    { x: loa, y: depth },
  ];

  // 3. Hull outline (closed loop)
  const profileHull: Point[] = [];

  // Start at stern deck
  profileHull.push({ x: 0, y: depth });

  // Go to bow deck
  profileHull.push({ x: loa, y: depth });

  // Bow Rake (deck at loa, slopes down to keel at loa-bowRakeLength)
  if (bowShape === 'raked' && bowRakeLength > 0) {
    const rakeSteps = 8;
    for (let i = 0; i <= rakeSteps; i++) {
      const t = i / rakeSteps;
      profileHull.push({
        x: loa - t * bowRakeLength,
        y: depth * (1 - Math.sin((t * Math.PI) / 2)), // Curved rake shape
      });
    }
  } else if (bowShape === 'spoon') {
    // Spoon bow curves from deck (at bow tip) down to keel further aft.
    // Use bowRakeLength if provided, otherwise a sensible default so a spoon
    // bow never collapses into a vertical (square) line.
    const spoonLength = bowRakeLength > 0.5 ? bowRakeLength : loa * 0.06;
    const rakeStartX = loa - spoonLength;
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      profileHull.push({
        x: loa - t * spoonLength,
        y: depth * Math.pow(1 - t, 2),
      });
    }
    // keep rakeStartX referenced for clarity of intent
    void rakeStartX;
  } else {
    // Square bow goes straight down to keel
    profileHull.push({ x: loa, y: 0 });
  }

  // Keel lines back to stern
  if (sternShape === 'skeg') {
    profileHull.push({ x: skegLength, y: 0 });
    profileHull.push({ x: skegLength, y: -skegDepth });
    profileHull.push({ x: 0, y: -skegDepth });
  } else if (sternShape === 'raked' && sternRakeLength > 0) {
    profileHull.push({ x: sternRakeLength, y: 0 });
    profileHull.push({ x: 0, y: depth });
  } else {
    profileHull.push({ x: 0, y: 0 });
  }

  // Close the loop
  if (profileHull[profileHull.length - 1].x !== 0 || profileHull[profileHull.length - 1].y !== depth) {
    profileHull.push({ x: 0, y: depth });
  }

  // Waterline
  const profileWaterline: Point[] = [
    { x: 0, y: draft },
    { x: loa, y: draft },
  ];

  // Centerline
  const profileCenterline: Point[] = [
    { x: 0, y: depth / 2 },
    { x: loa, y: depth / 2 },
  ];

  // Frames (drawn inside the hull, adjusting height for bow/stern rakes)
  const profileFrames: Point[][] = framePositions.map((fx) => {
    let yBottom = 0;
    if (bowShape === 'raked' && fx > loa - bowRakeLength) {
      const ratio = (loa - fx) / bowRakeLength;
      yBottom = depth * (1 - ratio);
    }
    if (sternShape === 'raked' && fx < sternRakeLength) {
      const ratio = fx / sternRakeLength;
      yBottom = depth * (1 - ratio);
    }
    return [
      { x: fx, y: yBottom },
      { x: fx, y: depth },
    ];
  });

  // Bulkheads
  const profileBulkheads: Point[][] = allBulkheadPositions.map((bx) => {
    let yBottom = 0;
    if (bowShape === 'raked' && bx > loa - bowRakeLength) {
      yBottom = depth * (1 - (loa - bx) / bowRakeLength);
    }
    if (sternShape === 'raked' && bx < sternRakeLength) {
      yBottom = depth * (1 - bx / sternRakeLength);
    }
    return [
      { x: bx, y: yBottom },
      { x: bx, y: depth },
    ];
  });

  // ============ PROFILE GA DETAILS ============

  // 1. Bulwark (1.0m wall on deck)
  const profileBulwark: Point[] = [
    { x: 0, y: depth },
    { x: 0, y: depth + 1.0 },
    { x: loa, y: depth + 1.0 },
    { x: loa, y: depth },
  ];

  // 2. Fenders (Double strips running along the side, just below deck)
  const profileFenders: Point[][] = [
    [
      { x: 0, y: depth - 0.2 },
      { x: loa, y: depth - 0.2 },
    ],
    [
      { x: 0, y: depth - 0.5 },
      { x: loa, y: depth - 0.5 },
    ],
  ];

  // 3. Superstructure Deckhouse (Multi-tier, placed aft/stern)
  const profileSuperstructure: Point[][] = [];
  const profileWindows: Point[][] = [];
  const profileFunnel: Point[] = [];
  const profileWinches: Point[][] = [];

  // Superstructure parameters
  const shLength = Math.min(18, loa * 0.3); // Length of deckhouse
  const shStart = 2.0;                      // Aft clearance
  const shEnd = shStart + shLength;
  const tierHeight = 2.4;

  // Only manned / self-propelled barges carry a deckhouse, wheelhouse, funnel
  // and engines. A standard barge is an unpowered flat pontoon, so drawing this
  // machinery on every hull made designs read as ships/tugs, not barges.
  if (isSelfPropelled && loa > 25) {
    // Tier 1 (Accommodations)
    profileSuperstructure.push([
      { x: shStart, y: depth },
      { x: shStart, y: depth + tierHeight },
      { x: shEnd, y: depth + tierHeight },
      { x: shEnd, y: depth },
      { x: shStart, y: depth },
    ]);

    // Tier 2 (Wheelhouse)
    const whLength = shLength * 0.6;
    const whStart = shStart + shLength * 0.3;
    const whEnd = whStart + whLength;
    profileSuperstructure.push([
      { x: whStart, y: depth + tierHeight },
      { x: whStart, y: depth + tierHeight * 2 },
      { x: whEnd, y: depth + tierHeight * 2 },
      { x: whEnd, y: depth + tierHeight },
      { x: whStart, y: depth + tierHeight },
    ]);

    // Funnel (aft of wheelhouse)
    const funnelStart = shStart + 1.5;
    const funnelEnd = funnelStart + 2.0;
    const funnelHeight = depth + tierHeight * 2.2;
    profileFunnel.push(
      { x: funnelStart, y: depth + tierHeight },
      { x: funnelStart, y: funnelHeight },
      { x: funnelEnd, y: funnelHeight },
      { x: funnelEnd + 0.4, y: depth + tierHeight }
    );

    // Windows for Tier 1
    const numWinT1 = Math.floor(shLength / 3);
    for (let i = 0; i < numWinT1; i++) {
      const wx = shStart + 2 + i * 3.0;
      profileWindows.push([
        { x: wx - 0.4, y: depth + 1.0 },
        { x: wx + 0.4, y: depth + 1.0 },
        { x: wx + 0.4, y: depth + 1.8 },
        { x: wx - 0.4, y: depth + 1.8 },
        { x: wx - 0.4, y: depth + 1.0 },
      ]);
    }

    // Windows for Wheelhouse (Tier 2)
    const numWinT2 = Math.floor(whLength / 2);
    for (let i = 0; i < numWinT2; i++) {
      const wx = whStart + 1.5 + i * 2.0;
      profileWindows.push([
        { x: wx - 0.5, y: depth + tierHeight + 0.8 },
        { x: wx + 0.5, y: depth + tierHeight + 0.8 },
        { x: wx + 0.5, y: depth + tierHeight + 1.8 },
        { x: wx - 0.5, y: depth + tierHeight + 1.8 },
        { x: wx - 0.5, y: depth + tierHeight + 0.8 },
      ]);
    }

    // Towing Winch (aft of deckhouse)
    const winchX = shEnd + 2.0;
    profileWinches.push([
      { x: winchX, y: depth },
      { x: winchX, y: depth + 1.2 },
      { x: winchX + 1.5, y: depth + 1.2 },
      { x: winchX + 1.5, y: depth },
      { x: winchX, y: depth },
    ]);
  }

  // Anchor Windlass Winch (Bow deck)
  const windlassX = loa - 5.0;
  profileWinches.push([
    { x: windlassX, y: depth },
    { x: windlassX, y: depth + 1.0 },
    { x: windlassX + 2.0, y: depth + 1.0 },
    { x: windlassX + 2.0, y: depth },
    { x: windlassX, y: depth },
  ]);

  // ============ PLAN VIEW (Top View) ============

  // Deck outline with tapered rakes
  const planHull: Point[] = [];
  const bowIsTapered = bowShape === 'raked' || bowShape === 'spoon';
  if (bowIsTapered) {
    const taperLen = bowRakeLength > 0.5 ? bowRakeLength : loa * 0.06;
    const rakeStartX = loa - taperLen;
    const taperWidth = beam * 0.92;
    planHull.push({ x: 0, y: -beam / 2 });
    planHull.push({ x: 0, y: beam / 2 });
    planHull.push({ x: rakeStartX, y: beam / 2 });
    planHull.push({ x: loa, y: taperWidth / 2 });
    planHull.push({ x: loa, y: -taperWidth / 2 });
    planHull.push({ x: rakeStartX, y: -beam / 2 });
    planHull.push({ x: 0, y: -beam / 2 });
  } else {
    planHull.push({ x: 0, y: -beam / 2 });
    planHull.push({ x: 0, y: beam / 2 });
    planHull.push({ x: loa, y: beam / 2 });
    planHull.push({ x: loa, y: -beam / 2 });
    planHull.push({ x: 0, y: -beam / 2 });
  }

  // Frames on plan
  const planFrames: Point[][] = framePositions.map((fx) => [
    { x: fx, y: -beam / 2 },
    { x: fx, y: beam / 2 },
  ]);

  // Bulkheads on plan
  const planBulkheads: Point[][] = allBulkheadPositions.map((bx) => [
    { x: bx, y: -beam / 2 },
    { x: bx, y: beam / 2 },
  ]);
  longitudinalBulkheads.forEach((by) => {
    planBulkheads.push([
      { x: 0, y: by },
      { x: loa, y: by },
    ]);
  });

  // Hatches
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

  // ============ PLAN GA DETAILS ============

  // 1. Superstructure Outline on Main Deck
  const planSuperstructure: Point[][] = [];
  const planConsole: Point[] = [];
  if (isSelfPropelled && loa > 25) {
    planSuperstructure.push([
      { x: shStart, y: -beam * 0.4 },
      { x: shStart, y: beam * 0.4 },
      { x: shEnd, y: beam * 0.4 },
      { x: shEnd, y: -beam * 0.4 },
      { x: shStart, y: -beam * 0.4 },
    ]);

    // Wheelhouse console at bridge deck
    const whStart = shStart + shLength * 0.3;
    const whEnd = whStart + shLength * 0.6;
    planConsole.push(
      { x: whEnd - 1.2, y: -1.5 },
      { x: whEnd - 0.4, y: -1.5 },
      { x: whEnd - 0.4, y: 1.5 },
      { x: whEnd - 1.2, y: 1.5 },
      { x: whEnd - 1.2, y: -1.5 }
    );
  }

  // 2. Engines & generators inside bottom plan (hold)
  const planEngines: Point[][] = [];
  const planGenerators: Point[][] = [];
  
  if (isSelfPropelled && loa > 25) {
    // Twin main engines (positioned aft in engine room)
    const engLength = 3.5;
    const engWidth = 1.2;
    const engX = shStart + shLength * 0.4;
    
    // Starboard Engine
    planEngines.push([
      { x: engX - engLength/2, y: beam*0.18 - engWidth/2 },
      { x: engX + engLength/2, y: beam*0.18 - engWidth/2 },
      { x: engX + engLength/2, y: beam*0.18 + engWidth/2 },
      { x: engX - engLength/2, y: beam*0.18 + engWidth/2 },
      { x: engX - engLength/2, y: beam*0.18 - engWidth/2 },
    ]);

    // Port Engine
    planEngines.push([
      { x: engX - engLength/2, y: -beam*0.18 - engWidth/2 },
      { x: engX + engLength/2, y: -beam*0.18 - engWidth/2 },
      { x: engX + engLength/2, y: -beam*0.18 + engWidth/2 },
      { x: engX - engLength/2, y: -beam*0.18 + engWidth/2 },
      { x: engX - engLength/2, y: -beam*0.18 - engWidth/2 },
    ]);

    // Generator sets
    const genLength = 1.6;
    const genWidth = 0.8;
    const genX = engX - 2.2;
    
    planGenerators.push([
      { x: genX - genLength/2, y: beam*0.35 - genWidth/2 },
      { x: genX + genLength/2, y: beam*0.35 - genWidth/2 },
      { x: genX + genLength/2, y: beam*0.35 + genWidth/2 },
      { x: genX - genLength/2, y: beam*0.35 + genWidth/2 },
      { x: genX - genLength/2, y: beam*0.35 - genWidth/2 },
    ]);

    planGenerators.push([
      { x: genX - genLength/2, y: -beam*0.35 - genWidth/2 },
      { x: genX + genLength/2, y: -beam*0.35 - genWidth/2 },
      { x: genX + genLength/2, y: -beam*0.35 + genWidth/2 },
      { x: genX - genLength/2, y: -beam*0.35 + genWidth/2 },
      { x: genX - genLength/2, y: -beam*0.35 - genWidth/2 },
    ]);
  }

  // ============ CROSS-SECTION VIEW (Beam x Depth) ============
  const halfBeam = beam / 2;
  const sectionHull: Point[] = [];
  if (bottomProfile === 'v_bottom' && vBottomAngle > 0) {
    const vRise = halfBeam * Math.tan((vBottomAngle * Math.PI) / 180);
    sectionHull.push({ x: -halfBeam, y: vRise });
    sectionHull.push({ x: 0, y: 0 });
    sectionHull.push({ x: halfBeam, y: vRise });
  } else {
    sectionHull.push({ x: -halfBeam, y: 0 });
    sectionHull.push({ x: halfBeam, y: 0 });
  }
  sectionHull.push({ x: halfBeam, y: depth });
  sectionHull.push({ x: -halfBeam, y: depth });
  sectionHull.push({ x: -halfBeam, y: bottomProfile === 'v_bottom' ? halfBeam * Math.tan((vBottomAngle * Math.PI) / 180) : 0 });

  // Frames on Cross-section
  let sectionFrames: Point[][] = [];
  if (framingSystem === 'transverse') {
    const numLines = Math.max(3, Math.floor(depth / frameSpacingM));
    sectionFrames = Array.from({ length: numLines + 1 }, (_, i) => {
      const fy = (i / numLines) * depth;
      return [
        { x: -halfBeam, y: fy },
        { x: halfBeam, y: fy },
      ];
    });
  } else {
    const numLines = Math.max(4, Math.floor(beam / frameSpacingM));
    sectionFrames = Array.from({ length: numLines + 1 }, (_, i) => {
      const fx = -halfBeam + (i / numLines) * beam;
      return [
        { x: fx, y: 0 },
        { x: fx, y: depth },
      ];
    });
  }

  // Bulkheads in cross section
  const sectionBulkheads: Point[][] = [];

  // Dynamic internal layout for cross-section based on bargeType
  const sectionTanks: Point[][] = [];
  const sectionDoubleBottom: Point[] = [];
  const sectionBrackets: Point[][] = [];
  const sectionGirders: Point[][] = [];

  // Double Bottom parameter (ABS rule: Tank / Hopper / Spud require double bottoms)
  const hasDoubleBottom = bargeType === 'tank' || bargeType === 'hopper' || bargeType === 'split_hopper' || bargeType === 'spud';
  const dbHeight = 0.8; // 0.8m double bottom height

  if (hasDoubleBottom) {
    sectionDoubleBottom.push({ x: -halfBeam + 0.4, y: dbHeight });
    sectionDoubleBottom.push({ x: halfBeam - 0.4, y: dbHeight });
  }

  // 1. Tank Barge Layout: Double Side voids and centerline bulkheads
  if (bargeType === 'tank') {
    const sideVoidWidth = 0.8;
    // Inner side bulkheads
    sectionBulkheads.push(
      [
        { x: -halfBeam + sideVoidWidth, y: dbHeight },
        { x: -halfBeam + sideVoidWidth, y: depth },
      ],
      [
        { x: halfBeam - sideVoidWidth, y: dbHeight },
        { x: halfBeam - sideVoidWidth, y: depth },
      ],
      [
        { x: 0, y: dbHeight },
        { x: 0, y: depth },
      ]
    );

    // Main tanks (filled/hatched)
    sectionTanks.push(
      [
        { x: -halfBeam + sideVoidWidth, y: dbHeight },
        { x: 0, y: dbHeight },
        { x: 0, y: depth },
        { x: -halfBeam + sideVoidWidth, y: depth },
        { x: -halfBeam + sideVoidWidth, y: dbHeight },
      ],
      [
        { x: 0, y: dbHeight },
        { x: halfBeam - sideVoidWidth, y: dbHeight },
        { x: halfBeam - sideVoidWidth, y: depth },
        { x: 0, y: depth },
        { x: 0, y: dbHeight },
      ]
    );
  }

  // 2. Hopper / Split Hopper Layout: Sloped hopper cargo hold
  else if (bargeType === 'hopper' || bargeType === 'split_hopper') {
    const hopperTopWidth = beam * 0.76;
    const hopperBottomWidth = beam * 0.52;
    const hopperBottomHeight = dbHeight;
    
    const portHopperTop = -hopperTopWidth / 2;
    const portHopperBottom = -hopperBottomWidth / 2;
    const stbdHopperTop = hopperTopWidth / 2;
    const stbdHopperBottom = hopperBottomWidth / 2;

    // Sloped hopper sides (separate segment pairs so they all render)
    sectionBulkheads.push(
      [
        { x: portHopperTop, y: depth },
        { x: portHopperBottom, y: hopperBottomHeight },
      ],
      [
        { x: portHopperBottom, y: hopperBottomHeight },
        { x: stbdHopperBottom, y: hopperBottomHeight },
      ],
      [
        { x: stbdHopperBottom, y: hopperBottomHeight },
        { x: stbdHopperTop, y: depth },
      ]
    );

    // Centerline division in double bottom
    sectionBulkheads.push([
      { x: 0, y: 0 },
      { x: 0, y: hopperBottomHeight },
    ]);

    // Main hopper hold area
    sectionTanks.push([
      { x: portHopperTop, y: depth },
      { x: portHopperBottom, y: hopperBottomHeight },
      { x: stbdHopperBottom, y: hopperBottomHeight },
      { x: stbdHopperTop, y: depth },
      { x: portHopperTop, y: depth },
    ]);
  }

  // 3. Split Hopper Hinge and Split Keel Gap
  if (bargeType === 'split_hopper') {
    // Hinge at deck centerline
    sectionBulkheads.push([
      { x: -0.15, y: depth },
      { x: 0.15, y: depth },
    ]);
    // Keel centerline split
    sectionBulkheads.push(
      [
        { x: -0.2, y: 0 },
        { x: -0.2, y: dbHeight },
      ],
      [
        { x: 0.2, y: 0 },
        { x: 0.2, y: dbHeight },
      ]
    );
  }

  // 4. Spud Barge spud well casings
  else if (bargeType === 'spud') {
    const wellRadius = 0.35;
    const wellX = halfBeam - 1.2;
    
    // Port spud well casing
    sectionBulkheads.push(
      [
        { x: -wellX - wellRadius, y: 0 },
        { x: -wellX - wellRadius, y: depth },
      ],
      [
        { x: -wellX + wellRadius, y: 0 },
        { x: -wellX + wellRadius, y: depth },
      ]
    );

    // Starboard spud well casing
    sectionBulkheads.push(
      [
        { x: wellX - wellRadius, y: 0 },
        { x: wellX - wellRadius, y: depth },
      ],
      [
        { x: wellX + wellRadius, y: 0 },
        { x: wellX + wellRadius, y: depth },
      ]
    );
  }

  // Standard Longitudinal Bulkheads if any
  longitudinalBulkheads.forEach((lb) => {
    // Avoid double bulkheads if already defined above
    if (bargeType !== 'tank' || Math.abs(lb) > beam * 0.3) {
      sectionBulkheads.push([
        { x: lb, y: 0 },
        { x: lb, y: depth },
      ]);
    }
  });

  // Brackets (Gussets)
  sectionBrackets.push(
    // Bilge Bracket Port
    [
      { x: -halfBeam, y: hasDoubleBottom ? dbHeight : 0 },
      { x: -halfBeam + 0.8, y: hasDoubleBottom ? dbHeight : 0 },
      { x: -halfBeam, y: hasDoubleBottom ? dbHeight + 0.8 : 0.8 },
      { x: -halfBeam, y: hasDoubleBottom ? dbHeight : 0 },
    ],
    // Bilge Bracket Stbd
    [
      { x: halfBeam, y: hasDoubleBottom ? dbHeight : 0 },
      { x: halfBeam - 0.8, y: hasDoubleBottom ? dbHeight : 0 },
      { x: halfBeam, y: hasDoubleBottom ? dbHeight + 0.8 : 0.8 },
      { x: halfBeam, y: hasDoubleBottom ? dbHeight : 0 },
    ],
    // Deck Bracket Port
    [
      { x: -halfBeam, y: depth - 0.6 },
      { x: -halfBeam + 0.6, y: depth },
      { x: -halfBeam, y: depth },
      { x: -halfBeam, y: depth - 0.6 },
    ],
    // Deck Bracket Stbd
    [
      { x: halfBeam, y: depth - 0.6 },
      { x: halfBeam - 0.6, y: depth },
      { x: halfBeam, y: depth },
      { x: halfBeam, y: depth - 0.6 },
    ]
  );

  // Deck Girders
  const numGirders = Math.floor(beam / 2.5);
  for (let i = 1; i < numGirders; i++) {
    const gx = -halfBeam + (i / numGirders) * beam;
    // Don't draw girder if it conflicts with hopper hatch area
    const inHopperOpening = (bargeType === 'hopper' || bargeType === 'split_hopper') && Math.abs(gx) < (beam * 0.75 / 2);
    if (Math.abs(gx) > 0.5 && !inHopperOpening) {
      sectionGirders.push([
        { x: gx - 0.1, y: depth },
        { x: gx - 0.1, y: depth - 0.35 },
        { x: gx + 0.1, y: depth - 0.35 },
        { x: gx + 0.1, y: depth },
      ]);
    }
  }

  // Midship section is the hull section
  const midshipSection = [...sectionHull];

  return {
    profileHull,
    profileDeck,
    profileKeel,
    profileWaterline,
    profileFrames,
    profileBulkheads,
    profileCenterline,
    
    // GA profile
    profileBulwark,
    profileFenders,
    profileSuperstructure,
    profileWindows,
    profileFunnel,
    profileWinches,

    planHull,
    planHatches,
    planManholes: manholes.map((m) => ({ x: m.x, y: m.y })),
    planMooring: mooringGear.map((m) => ({ x: m.x, y: m.y })),
    planSpudWells: spudWells.map((s) => ({ x: s.x, y: s.y })),
    planFrames,
    planBulkheads,
    
    // GA plan
    planSuperstructure,
    planEngines,
    planGenerators,
    planConsole,

    sectionHull,
    sectionFrames,
    sectionBulkheads,
    sectionTanks,
    
    // GA section
    sectionDoubleBottom,
    sectionBrackets,
    sectionGirders,

    freeboard,
    midshipSection,
    lightshipWeight,
    cargoVolume,
    framePositions,

    // Naval Architecture hydrostatics
    displacement,
    blockCoefficient,
    waterplaneArea,
    waterplaneCoefficient,
    tpc,
    mct,
    gmEstimate,
    kb,
    bm,
    kg,
    tankVolumes,
    maxBendingMoment,
    deadweightCapacity,
    lbRatio,
    bdRatio,
    ldRatio,
  };
}
