import type { BargeSpecs, BargeGeometry, ValidationResult, DesignValidation } from './types';

/**
 * Industry-standard validation rules for barge design.
 * Checks against ABS, IRS, and Lloyds classification society requirements.
 */
export function validateDesign(specs: BargeSpecs, geometry: BargeGeometry): DesignValidation {
  const results: ValidationResult[] = [];
  const society = specs.classificationSociety;

  // ============ DIMENSION CHECKS ============

  // L/B Ratio (typical 4–7 for barges)
  if (geometry.lbRatio > 0) {
    if (geometry.lbRatio >= 4 && geometry.lbRatio <= 7) {
      results.push({
        id: 'lb-ratio',
        category: 'dimensions',
        severity: 'pass',
        rule: 'L/B Ratio',
        message: `L/B = ${geometry.lbRatio.toFixed(2)} — within acceptable range (4.0–7.0)`,
        detail: 'The length-to-beam ratio is within the typical range for barges, providing good stability and cargo capacity.',
        society,
      });
    } else if (geometry.lbRatio < 3.5 || geometry.lbRatio > 8) {
      results.push({
        id: 'lb-ratio',
        category: 'dimensions',
        severity: 'fail',
        rule: 'L/B Ratio',
        message: `L/B = ${geometry.lbRatio.toFixed(2)} — outside acceptable range (4.0–7.0)`,
        detail: geometry.lbRatio < 3.5
          ? 'Vessel is too wide relative to length. This causes excessive hull girder stress and poor hydrodynamic performance.'
          : 'Vessel is too narrow relative to length. This reduces stability and cargo capacity.',
        society,
      });
    } else {
      results.push({
        id: 'lb-ratio',
        category: 'dimensions',
        severity: 'warning',
        rule: 'L/B Ratio',
        message: `L/B = ${geometry.lbRatio.toFixed(2)} — near boundary of acceptable range (4.0–7.0)`,
        detail: 'Consider adjusting dimensions for optimal performance.',
        society,
      });
    }
  }

  // B/D Ratio (typical 2–4 for barges)
  if (geometry.bdRatio > 0) {
    if (geometry.bdRatio >= 2 && geometry.bdRatio <= 4) {
      results.push({
        id: 'bd-ratio',
        category: 'dimensions',
        severity: 'pass',
        rule: 'B/D Ratio',
        message: `B/D = ${geometry.bdRatio.toFixed(2)} — within acceptable range (2.0–4.0)`,
        detail: 'The beam-to-depth ratio provides adequate transverse strength and stability.',
        society,
      });
    } else {
      results.push({
        id: 'bd-ratio',
        category: 'dimensions',
        severity: geometry.bdRatio > 5 || geometry.bdRatio < 1.5 ? 'fail' : 'warning',
        rule: 'B/D Ratio',
        message: `B/D = ${geometry.bdRatio.toFixed(2)} — outside typical range (2.0–4.0)`,
        detail: geometry.bdRatio > 4
          ? 'Wide, shallow hull may require additional transverse framing to prevent hull distortion.'
          : 'Narrow, deep hull may have stability concerns.',
        society,
      });
    }
  }

  // Draft < Depth check
  if (specs.draft >= specs.depth) {
    results.push({
      id: 'draft-depth',
      category: 'dimensions',
      severity: 'fail',
      rule: 'Draft vs Depth',
      message: `Draft (${specs.draft}m) must be less than Depth (${specs.depth}m)`,
      detail: 'The design draft cannot equal or exceed the moulded depth. This would result in zero or negative freeboard.',
      society,
    });
  } else {
    results.push({
      id: 'draft-depth',
      category: 'dimensions',
      severity: 'pass',
      rule: 'Draft vs Depth',
      message: `Draft (${specs.draft}m) < Depth (${specs.depth}m) ✓`,
      detail: `Freeboard = ${geometry.freeboard.toFixed(2)}m`,
      society,
    });
  }

  // LOA range check
  if (specs.loa < 15) {
    results.push({
      id: 'loa-min',
      category: 'dimensions',
      severity: 'warning',
      rule: 'Minimum LOA',
      message: `LOA = ${specs.loa}m — very short for a classed barge`,
      detail: 'Most classification societies require minimum 15m for classed barges. Verify with the intended classification society.',
      society,
    });
  }

  // ============ STRUCTURAL / CLASSIFICATION CHECKS ============

  // Collision Bulkhead Position (ABS: 5–8% of LOA from bow)
  const collBhdMinPct = 0.05;
  const collBhdMaxPct = society === 'Lloyds' ? 0.08 : 0.08; // All societies similar range
  const collBhdMin = specs.loa * collBhdMinPct;
  const collBhdMax = specs.loa * collBhdMaxPct;

  if (specs.collisionBulkhead >= collBhdMin && specs.collisionBulkhead <= collBhdMax) {
    results.push({
      id: 'coll-bhd',
      category: 'classification',
      severity: 'pass',
      rule: `${society} Collision Bulkhead`,
      message: `Collision BHD at ${specs.collisionBulkhead.toFixed(1)}m — within ${society} range (${collBhdMin.toFixed(1)}–${collBhdMax.toFixed(1)}m)`,
      detail: `${society} requires the collision bulkhead to be between 5% and 8% of LOA from the bow.`,
      society,
    });
  } else {
    results.push({
      id: 'coll-bhd',
      category: 'classification',
      severity: 'fail',
      rule: `${society} Collision Bulkhead`,
      message: `Collision BHD at ${specs.collisionBulkhead.toFixed(1)}m — outside ${society} range (${collBhdMin.toFixed(1)}–${collBhdMax.toFixed(1)}m)`,
      detail: `${society} requires the collision bulkhead to be between 5% (${collBhdMin.toFixed(1)}m) and 8% (${collBhdMax.toFixed(1)}m) of LOA from the forward perpendicular.`,
      society,
    });
  }

  // Minimum number of transverse bulkheads
  const minBulkheads = Math.max(2, Math.floor(specs.loa / 25));
  if (specs.transverseBulkheads.length >= minBulkheads) {
    results.push({
      id: 'min-bhd',
      category: 'structural',
      severity: 'pass',
      rule: 'Minimum Bulkheads',
      message: `${specs.transverseBulkheads.length} transverse bulkheads — meets minimum requirement (${minBulkheads})`,
      detail: `For a ${specs.loa}m vessel, at least ${minBulkheads} watertight transverse bulkheads are recommended.`,
      society,
    });
  } else {
    results.push({
      id: 'min-bhd',
      category: 'structural',
      severity: 'warning',
      rule: 'Minimum Bulkheads',
      message: `${specs.transverseBulkheads.length} transverse bulkheads — below recommended minimum (${minBulkheads})`,
      detail: `For a ${specs.loa}m vessel, at least ${minBulkheads} watertight transverse bulkheads are recommended for damage stability.`,
      society,
    });
  }

  // Frame spacing check
  const frameSpacingM = specs.frameSpacing / 1000;
  const maxFrameSpacing = specs.loa > 75 ? 0.6 : specs.loa > 50 ? 0.7 : 0.8;
  if (frameSpacingM <= maxFrameSpacing) {
    results.push({
      id: 'frame-spacing',
      category: 'structural',
      severity: 'pass',
      rule: 'Frame Spacing',
      message: `Frame spacing ${specs.frameSpacing}mm — adequate for ${specs.loa}m vessel`,
      detail: `Maximum recommended spacing for a ${specs.loa}m barge is ${maxFrameSpacing * 1000}mm.`,
      society,
    });
  } else {
    results.push({
      id: 'frame-spacing',
      category: 'structural',
      severity: 'warning',
      rule: 'Frame Spacing',
      message: `Frame spacing ${specs.frameSpacing}mm — may be too wide for ${specs.loa}m vessel`,
      detail: `Maximum recommended spacing for a ${specs.loa}m barge is ${maxFrameSpacing * 1000}mm. Consider reducing to improve structural integrity.`,
      society,
    });
  }

  // ============ STABILITY CHECKS ============

  // Metacentric Height (GM)
  if (geometry.gmEstimate > 1.0) {
    results.push({
      id: 'gm-check',
      category: 'stability',
      severity: 'pass',
      rule: 'Metacentric Height (GM)',
      message: `GM = ${geometry.gmEstimate.toFixed(2)}m — adequate initial stability`,
      detail: 'GM exceeds 1.0m, indicating good initial stability. Note: This is an estimate; detailed stability calculations should be performed.',
      society,
    });
  } else if (geometry.gmEstimate > 0.15) {
    results.push({
      id: 'gm-check',
      category: 'stability',
      severity: 'warning',
      rule: 'Metacentric Height (GM)',
      message: `GM = ${geometry.gmEstimate.toFixed(2)}m — marginal stability`,
      detail: 'GM is below 1.0m. While still positive, this indicates marginal stability. Detailed stability analysis is recommended. Minimum IMO requirement is 0.15m.',
      society,
    });
  } else {
    results.push({
      id: 'gm-check',
      category: 'stability',
      severity: 'fail',
      rule: 'Metacentric Height (GM)',
      message: `GM = ${geometry.gmEstimate.toFixed(2)}m — insufficient stability`,
      detail: 'GM is below the IMO minimum of 0.15m. The vessel will be unstable. Increase beam or reduce KG.',
      society,
    });
  }

  // Freeboard check
  const minFreeboard = specs.depth * 0.15; // 15% of depth as minimum
  if (geometry.freeboard >= minFreeboard) {
    results.push({
      id: 'freeboard',
      category: 'stability',
      severity: 'pass',
      rule: 'Minimum Freeboard',
      message: `Freeboard = ${geometry.freeboard.toFixed(2)}m — adequate`,
      detail: `Minimum recommended freeboard for this vessel is ${minFreeboard.toFixed(2)}m (15% of depth).`,
      society,
    });
  } else if (geometry.freeboard > 0) {
    results.push({
      id: 'freeboard',
      category: 'stability',
      severity: 'warning',
      rule: 'Minimum Freeboard',
      message: `Freeboard = ${geometry.freeboard.toFixed(2)}m — below recommended minimum (${minFreeboard.toFixed(2)}m)`,
      detail: 'Low freeboard increases risk of deck immersion and water ingress. Consider reducing design draft or increasing depth.',
      society,
    });
  }

  // Deadweight capacity check
  if (specs.bargeType !== 'spud' && geometry.deadweightCapacity < specs.dwt) {
    results.push({
      id: 'dwt-capacity',
      category: 'general',
      severity: 'warning',
      rule: 'Deadweight Capacity',
      message: `DWT capacity (${geometry.deadweightCapacity.toFixed(0)}t) may be less than design DWT (${specs.dwt}t)`,
      detail: 'The displacement-based deadweight capacity is less than the specified DWT. Consider increasing draft or hull dimensions.',
      society,
    });
  } else if (specs.bargeType !== 'spud') {
    results.push({
      id: 'dwt-capacity',
      category: 'general',
      severity: 'pass',
      rule: 'Deadweight Capacity',
      message: `DWT capacity (${geometry.deadweightCapacity.toFixed(0)}t) meets design DWT (${specs.dwt}t) ✓`,
      detail: 'The hull has sufficient displacement to carry the design deadweight tonnage.',
      society,
    });
  }

  // ============ AGGREGATE ============
  const passCount = results.filter((r) => r.severity === 'pass').length;
  const warningCount = results.filter((r) => r.severity === 'warning').length;
  const failCount = results.filter((r) => r.severity === 'fail').length;

  const overallStatus: DesignValidation['overallStatus'] =
    failCount > 0 ? 'fail' : warningCount > 0 ? 'warning' : 'pass';

  return { results, passCount, warningCount, failCount, overallStatus };
}
