import type {
  BargeSpecs,
  Manhole,
  Hatch,
  MooringPoint,
  SpudWell,
} from './types';

/**
 * Deterministic spec sanitizer.
 *
 * The LLM is good at high-level choices (barge type, bow/stern shape, rough
 * bulkhead logic) but unreliable at precise numeric layout and staying in
 * bounds. Trusting its raw coordinates is the main reason designs render
 * "wrong" — hatches/mooring float off the hull, bulkheads land outside the
 * length, collision bulkheads ignore the rule, etc.
 *
 * This module sits BETWEEN the AI output and computeGeometry(). It:
 *   1. Clamps every hull dimension and shape parameter into a valid range.
 *   2. Repairs bulkhead lists (sorted, unique, strictly inside the hull).
 *   3. Enforces the collision-bulkhead rule (5–8% of LOA) in code.
 *   4. Re-derives deck features procedurally so they ALWAYS sit on the hull.
 *
 * The result is guaranteed to be a coherent, in-bounds BargeSpecs.
 */

const clamp = (v: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, v));

const num = (v: unknown, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : fallback;

const oneOf = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;

const BARGE_TYPES = ['deck', 'hopper', 'tank', 'split_hopper', 'spud'] as const;
const BOW_SHAPES = ['raked', 'spoon'] as const;
const STERN_SHAPES = ['square', 'raked', 'skeg'] as const;
const BOTTOM_PROFILES = ['flat', 'v_bottom'] as const;
const FRAMING = ['transverse', 'longitudinal'] as const;
const SOCIETIES = ['ABS', 'IRS', 'Lloyds'] as const;
const MOORING_TYPES = ['bollard', 'bitt', 'chock', 'smit_bracket'] as const;

/**
 * Procedurally place mooring gear at corners + midsides. The LLM is worst at
 * this, so we always regenerate it deterministically instead of trusting it.
 */
function placeMooring(loa: number, beam: number): MooringPoint[] {
  const yEdge = beam / 2 - Math.min(1, beam * 0.08);
  const xs = loa > 40 ? [2, loa / 2, loa - 2] : [2, loa - 2];
  const points: MooringPoint[] = [];
  let n = 1;
  for (const x of xs) {
    for (const y of [yEdge, -yEdge]) {
      points.push({
        id: `B${n++}`,
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
        type: 'bollard',
      });
    }
  }
  return points;
}

/**
 * One access manhole per compartment, on the centerline, at the compartment
 * mid-length. Guarantees they land inside the hull and read as a tidy row.
 */
function placeManholes(loa: number, bulkheads: number[]): Manhole[] {
  const stations = [0, ...bulkheads, loa];
  const holes: Manhole[] = [];
  let n = 1;
  for (let i = 0; i < stations.length - 1; i++) {
    const mid = (stations[i] + stations[i + 1]) / 2;
    if (mid > 1 && mid < loa - 1) {
      holes.push({ id: `MH${n++}`, x: Math.round(mid * 10) / 10, y: 0, diameter: 0.6 });
    }
  }
  return holes;
}

/**
 * Cargo hatches, sized to the beam and centered, one per compartment. Only
 * meaningful for types with deck openings; a plain deck barge stays clear.
 */
function placeHatches(loa: number, beam: number, bargeType: string, bulkheads: number[]): Hatch[] {
  if (bargeType === 'deck') return [];
  const stations = [0, ...bulkheads, loa];
  const hatchWidth = Math.max(2, beam * 0.6);
  const hatches: Hatch[] = [];
  let n = 1;
  for (let i = 0; i < stations.length - 1; i++) {
    const compLen = stations[i + 1] - stations[i];
    const mid = (stations[i] + stations[i + 1]) / 2;
    const hatchLen = Math.max(1.5, compLen * 0.6);
    if (compLen > 3 && mid > 2 && mid < loa - 2) {
      hatches.push({
        id: `H${n++}`,
        x: Math.round(mid * 10) / 10,
        y: 0,
        width: Math.round(hatchWidth * 10) / 10,
        length: Math.round(hatchLen * 10) / 10,
      });
    }
  }
  return hatches;
}

/** Two spud wells near the stern quarters, inside the beam. */
function placeSpudWells(loa: number, beam: number): SpudWell[] {
  const y = beam / 2 - 1.2;
  const x = loa * 0.15;
  return [
    { id: 'SW1', x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, diameter: 0.6 },
    { id: 'SW2', x: Math.round(x * 10) / 10, y: Math.round(-y * 10) / 10, diameter: 0.6 },
  ];
}

/** Sort, de-duplicate and keep only bulkheads strictly inside the hull. */
function cleanTransverseBulkheads(raw: unknown, loa: number): number[] {
  const arr = Array.isArray(raw) ? raw : [];
  const seen = new Set<number>();
  const out: number[] = [];
  for (const v of arr) {
    if (typeof v !== 'number' || !Number.isFinite(v)) continue;
    const x = Math.round(clamp(v, 1, loa - 1) * 10) / 10;
    if (x > 0.5 && x < loa - 0.5 && !seen.has(x)) {
      seen.add(x);
      out.push(x);
    }
  }
  out.sort((a, b) => a - b);
  // Fall back to evenly-spaced compartments if the AI gave nothing usable.
  if (out.length === 0) {
    const count = Math.max(2, Math.round(loa / 15));
    for (let i = 1; i < count; i++) out.push(Math.round((loa * i / count) * 10) / 10);
  }
  return out;
}

export function sanitizeSpecs(raw: Partial<BargeSpecs>, base: BargeSpecs): BargeSpecs {
  // ---- Hull dimensions ----
  const loa = clamp(num(raw.loa, base.loa), 10, 300);
  const beam = clamp(num(raw.beam, base.beam), 3, 60);
  const depth = clamp(num(raw.depth, base.depth), 1, 25);
  // Draft must stay below depth (there must be freeboard).
  const draft = clamp(num(raw.draft, base.draft), 0.5, depth - 0.3);

  // ---- Type & shapes ----
  const bargeType = oneOf(raw.bargeType, BARGE_TYPES, base.bargeType);
  const bowShape = oneOf(raw.bowShape, BOW_SHAPES, base.bowShape);
  const sternShape = oneOf(raw.sternShape, STERN_SHAPES, base.sternShape);
  const bottomProfile = oneOf(raw.bottomProfile, BOTTOM_PROFILES, base.bottomProfile);
  const framingSystem = oneOf(raw.framingSystem, FRAMING, base.framingSystem);
  const classificationSociety = oneOf(raw.classificationSociety, SOCIETIES, base.classificationSociety);

  // ---- Rake / bottom geometry (only meaningful for the chosen shape) ----
  let bowRakeLength = clamp(num(raw.bowRakeLength, base.bowRakeLength), 0, loa * 0.2);
  if ((bowShape === 'raked' || bowShape === 'spoon') && bowRakeLength < 0.5) {
    bowRakeLength = Math.round(loa * 0.06 * 10) / 10; // sensible default
  }
  const bowSwimAngle = clamp(num(raw.bowSwimAngle, base.bowSwimAngle), 20, 70);

  let sternRakeLength = clamp(num(raw.sternRakeLength, base.sternRakeLength), 0, loa * 0.2);
  if (sternShape === 'raked' && sternRakeLength < 0.5) {
    sternRakeLength = Math.round(loa * 0.06 * 10) / 10;
  }
  if (sternShape === 'square') sternRakeLength = 0;

  const vBottomAngle =
    bottomProfile === 'v_bottom' ? clamp(num(raw.vBottomAngle, base.vBottomAngle || 8), 1, 20) : 0;

  // ---- Framing ----
  const frameSpacing = clamp(num(raw.frameSpacing, base.frameSpacing), 400, 1000);

  // ---- Bulkheads ----
  const transverseBulkheads = cleanTransverseBulkheads(raw.transverseBulkheads, loa);

  // Collision bulkhead: enforce the 5–8% of LOA rule in code.
  const collisionBulkhead = Math.round(
    clamp(num(raw.collisionBulkhead, loa * 0.06), loa * 0.05, loa * 0.08) * 10
  ) / 10;

  const longitudinalBulkheads = (Array.isArray(raw.longitudinalBulkheads) ? raw.longitudinalBulkheads : [])
    .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
    .map((v) => Math.round(clamp(v, -beam / 2 + 0.5, beam / 2 - 0.5) * 10) / 10)
    .filter((v) => Math.abs(v) > 0.3);

  // ---- Cargo ----
  const dwt = clamp(num(raw.dwt, base.dwt), 1, loa * beam * depth * 1.2);
  const cargoSpecificGravity = clamp(num(raw.cargoSpecificGravity, base.cargoSpecificGravity), 0.4, 3);
  const deckLoadCapacity = clamp(num(raw.deckLoadCapacity, base.deckLoadCapacity), 1, 100);
  const cargoType =
    typeof raw.cargoType === 'string' && raw.cargoType.trim() ? raw.cargoType.trim() : base.cargoType;

  // ---- Self-propulsion: only manned/powered barges get a deckhouse+engines ----
  const isSelfPropelled =
    typeof raw.isSelfPropelled === 'boolean' ? raw.isSelfPropelled : base.isSelfPropelled ?? false;

  // ---- Deck features: regenerate procedurally so they always fit ----
  const mooringGear = placeMooring(loa, beam).map((m) => ({
    ...m,
    type: oneOf(raw.mooringGear?.[0]?.type, MOORING_TYPES, 'bollard'),
  }));
  const manholes = placeManholes(loa, transverseBulkheads);
  const hatches = placeHatches(loa, beam, bargeType, transverseBulkheads);
  const spudWells = bargeType === 'spud' ? placeSpudWells(loa, beam) : [];

  return {
    loa,
    beam,
    depth,
    draft,
    bargeType,
    cargoType,
    dwt,
    cargoSpecificGravity,
    deckLoadCapacity,
    framingSystem,
    frameSpacing,
    transverseBulkheads,
    longitudinalBulkheads,
    collisionBulkhead,
    bowShape,
    bowRakeLength,
    bowSwimAngle,
    sternShape,
    sternRakeLength,
    bottomProfile,
    vBottomAngle,
    manholes,
    hatches,
    mooringGear,
    spudWells,
    isSelfPropelled,
    classificationSociety,
    projectNumber:
      typeof raw.projectNumber === 'string' && raw.projectNumber ? raw.projectNumber : base.projectNumber,
    designerName:
      typeof raw.designerName === 'string' && raw.designerName ? raw.designerName : base.designerName,
  };
}

/**
 * Lenient JSON parser that recovers structured data from malformed AI outputs.
 * Handles unquoted keys, trailing commas, comments, single quotes, and raw key-value lines.
 */
export function parseLenientJSON(text: string): any {
  // Try clean JSON parse first
  try {
    return JSON.parse(text);
  } catch (e) {
    // Continue to cleanup
  }

  let cleaned = text.trim();

  // 1. Remove comments
  cleaned = cleaned.replace(/\/\*[\s\S]*?\*\/|([^\\:]|^)\/\/.*$/gm, '$1');

  // 2. Replace single quotes with double quotes
  cleaned = cleaned.replace(/'/g, '"');

  // 3. Fix unquoted keys
  cleaned = cleaned.replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":');

  // 4. Remove trailing commas
  cleaned = cleaned.replace(/,(\s*[\]}])/g, '$1');

  try {
    return JSON.parse(cleaned);
  } catch (e) {
    // Continue to regex extractor fallback
  }

  // 5. Fallback: Regex key-value extractor
  const obj: any = {};
  
  // Extract numeric values: "key": value
  const numRegex = /"([a-zA-Z0-9_]+)"\s*:\s*(-?\d+(?:\.\d+)?)/g;
  let match;
  while ((match = numRegex.exec(cleaned)) !== null) {
    obj[match[1]] = parseFloat(match[2]);
  }

  // Extract string values: "key": "value"
  const strRegex = /"([a-zA-Z0-9_]+)"\s*:\s*"([^"]*)"/g;
  while ((match = strRegex.exec(cleaned)) !== null) {
    obj[match[1]] = match[2];
  }

  // Extract boolean values: "key": true/false
  const boolRegex = /"([a-zA-Z0-9_]+)"\s*:\s*(true|false)/g;
  while ((match = boolRegex.exec(cleaned)) !== null) {
    obj[match[1]] = match[2] === 'true';
  }

  // Extract arrays of numbers: "key": [1, 2, 3]
  const arrRegex = /"([a-zA-Z0-9_]+)"\s*:\s*\[\s*([^\]]*)\s*\]/g;
  while ((match = arrRegex.exec(cleaned)) !== null) {
    const key = match[1];
    const vals = match[2].split(',').map(v => parseFloat(v.trim())).filter(Number.isFinite);
    obj[key] = vals;
  }

  if (Object.keys(obj).length > 0) {
    return obj;
  }

  throw new Error("Unable to extract valid JSON data");
}

