// All barge specification parameters
export interface BargeSpecs {
  // Hull Dimensions
  loa: number;           // Length Overall (m)
  beam: number;          // Maximum width (m)
  depth: number;         // Vertical distance keel to main deck (m)
  draft: number;         // Submerged depth under max load (m)

  // Barge Type
  bargeType: 'deck' | 'hopper' | 'tank' | 'split_hopper' | 'spud';

  // Cargo
  cargoType: string;     // Description of cargo
  dwt: number;           // Deadweight tonnage (tons)
  cargoSpecificGravity: number; // For tank/hopper sizing

  // Deck
  deckLoadCapacity: number; // tons/m²

  // Framing
  framingSystem: 'transverse' | 'longitudinal';
  frameSpacing: number;  // Distance between frames (mm)

  // Bulkheads
  transverseBulkheads: number[]; // Positions from bow (m)
  longitudinalBulkheads: number[]; // Positions from centerline (m, + starboard, - port)
  collisionBulkhead: number; // Distance from bow (m)

  // Bow
  bowShape: 'raked' | 'spoon';
  bowRakeLength: number; // m (for raked bow)
  bowSwimAngle: number;  // degrees (for raked bow)

  // Stern
  sternShape: 'square' | 'raked' | 'skeg';
  sternRakeLength: number; // m (for raked stern)

  // Bottom
  bottomProfile: 'flat' | 'v_bottom';
  vBottomAngle: number; // degrees (for V-bottom)

  // Deck Features
  manholes: Manhole[];
  hatches: Hatch[];

  // Mooring/Towing
  mooringGear: MooringPoint[];

  // Spud Wells (for spud barges)
  spudWells: SpudWell[];

  // Propulsion / manning — barges are unpowered pontoons by default.
  // Only when true does the GA draw a deckhouse, wheelhouse, funnel and engines.
  isSelfPropelled: boolean;

  // Classification Society
  classificationSociety: 'ABS' | 'IRS' | 'Lloyds';

  // Project Info
  projectNumber: string;
  designerName: string;
}

export interface Point { x: number; y: number; }
export interface Manhole { id: string; x: number; y: number; diameter: number; }
export interface Hatch { id: string; x: number; y: number; width: number; length: number; }
export interface MooringPoint { id: string; x: number; y: number; type: 'bollard' | 'bitt' | 'chock' | 'smit_bracket'; }
export interface SpudWell { id: string; x: number; y: number; diameter: number; }

// Computed geometry for rendering
export interface BargeGeometry {
  // Hull outline points for profile view (side view)
  profileHull: Point[];       // Hull outer outline
  profileDeck: Point[];       // Deck line
  profileKeel: Point[];       // Keel/bottom line
  profileWaterline: Point[];  // Draft waterline
  profileFrames: Point[][];   // Frame lines (vertical)
  profileBulkheads: Point[][]; // Bulkhead lines
  profileCenterline: Point[]; // Vertical centerline
  
  // Profile GA details
  profileBulwark: Point[];        // Top safety rail outline
  profileFenders: Point[][];      // Side fender strips
  profileSuperstructure: Point[][]; // Accommodation levels
  profileWindows: Point[][];      // Windows
  profileFunnel: Point[];         // Funnel
  profileWinches: Point[][];      // Winch details

  // Plan view (top view)
  planHull: Point[];          // Deck outline
  planHatches: Point[][];     // Hatch outline points for SVG paths
  planManholes: Point[];      // Manhole centers
  planMooring: Point[];       // Mooring gear positions
  planSpudWells: Point[];     // Spud well positions
  planFrames: Point[][];      // Frame lines on deck
  planBulkheads: Point[][];   // Bulkhead lines on deck
  
  // Plan GA Details (Multi-Deck)
  planSuperstructure: Point[][];  // Deckhouse main deck outline
  planEngines: Point[][];         // Twin main engines in hold
  planGenerators: Point[][];      // Generators in hold
  planConsole: Point[];           // Wheelhouse console details

  // Cross-section view
  sectionHull: Point[];       // Cross-section outline
  sectionFrames: Point[][];   // Frame profiles
  sectionBulkheads: Point[][]; // Bulkhead profiles
  sectionTanks: Point[][];    // Tank division areas
  
  // Cross-section GA details
  sectionDoubleBottom: Point[];   // Double bottom floor line
  sectionBrackets: Point[][];     // Corner brackets
  sectionGirders: Point[][];      // Structural deck girders

  // Computed values — Basic
  freeboard: number;          // Depth - Draft
  midshipSection: Point[];    // Midship cross-section
  lightshipWeight: number;    // Estimated lightship weight
  cargoVolume: number;        // Available cargo volume
  framePositions: number[];   // Frame x-positions

  // Computed values — Naval Architecture (Hydrostatics)
  displacement: number;       // Δ in tonnes (L × B × T × Cb × ρ)
  blockCoefficient: number;   // Cb (form factor)
  waterplaneArea: number;     // Awp in m² (L × B × Cwp)
  waterplaneCoefficient: number; // Cwp
  tpc: number;                // Tonnes Per Centimetre immersion
  mct: number;                // Moment to Change Trim 1cm (t·m)
  gmEstimate: number;         // Estimated Metacentric Height (m)
  kb: number;                 // Vertical centre of buoyancy (m)
  bm: number;                 // Metacentric radius (m)
  kg: number;                 // Estimated centre of gravity (m)
  tankVolumes: number[];      // Volume of each compartment (m³)
  maxBendingMoment: number;   // Max still-water bending moment (kN·m)
  deadweightCapacity: number; // DWT capacity = Δ - lightship (tonnes)
  lbRatio: number;            // L/B ratio
  bdRatio: number;            // B/D ratio
  ldRatio: number;            // L/D ratio
}

// Validation system types
export type ValidationSeverity = 'pass' | 'warning' | 'fail';

export interface ValidationResult {
  id: string;
  category: 'dimensions' | 'structural' | 'stability' | 'classification' | 'general';
  severity: ValidationSeverity;
  rule: string;
  message: string;
  detail: string;
  society?: string; // Which classification society rule applies
}

export interface DesignValidation {
  results: ValidationResult[];
  passCount: number;
  warningCount: number;
  failCount: number;
  overallStatus: ValidationSeverity;
}
