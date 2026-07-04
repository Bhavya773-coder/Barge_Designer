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

  // Plan view (top view)
  planHull: Point[];          // Deck outline
  planHatches: Point[][];     // Hatch outline points for SVG paths
  planManholes: Point[];      // Manhole centers
  planMooring: Point[];       // Mooring gear positions
  planSpudWells: Point[];     // Spud well positions
  planFrames: Point[][];      // Frame lines on deck
  planBulkheads: Point[][];   // Bulkhead lines on deck

  // Cross-section view
  sectionHull: Point[];       // Cross-section outline
  sectionFrames: Point[][];   // Frame profiles
  sectionBulkheads: Point[][]; // Bulkhead profiles
  sectionTanks: Point[][];    // Tank division areas

  // Computed values
  freeboard: number;          // Depth - Draft
  midshipSection: Point[];    // Midship cross-section
  lightshipWeight: number;    // Estimated lightship weight
  cargoVolume: number;        // Available cargo volume
  framePositions: number[];   // Frame x-positions
}
