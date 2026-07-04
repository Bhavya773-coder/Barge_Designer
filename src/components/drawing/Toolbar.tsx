import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Hand,
  Grid3X3,
  Ruler,
  Tag,
  Download,
  ChevronDown,
} from 'lucide-react';

interface ToolbarProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  panMode: boolean;
  onTogglePan: () => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  showDimensions: boolean;
  onToggleDimensions: () => void;
  showAnnotations: boolean;
  onToggleAnnotations: () => void;
  onExportSVG: () => void;
  onExportPNG: () => void;
}

export default function Toolbar({
  zoom,
  onZoomIn,
  onZoomOut,
  onReset,
  panMode,
  onTogglePan,
  showGrid,
  onToggleGrid,
  showDimensions,
  onToggleDimensions,
  showAnnotations,
  onToggleAnnotations,
  onExportSVG,
  onExportPNG,
}: ToolbarProps) {
  const btnBase = 'h-7 w-7 inline-flex items-center justify-center rounded transition-colors duration-150';
  const btnGhost = `${btnBase} text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#1E2A3A]`;
  const btnActive = `${btnBase} text-[#00D4FF] bg-[rgba(0,212,255,0.08)]`;

  return (
    <div
      className="flex items-center gap-1 px-3 select-none"
      style={{
        height: 40,
        backgroundColor: '#111827',
        borderBottom: '1px solid #1E293B',
      }}
    >
      {/* Left group: Zoom controls */}
      <div className="flex items-center gap-0.5">
        <button className={btnGhost} onClick={onReset} title="Reset View (Ctrl+0)">
          <Maximize2 size={14} />
        </button>
        <button className={btnGhost} onClick={onZoomOut} title="Zoom Out (Ctrl+-)">
          <ZoomOut size={14} />
        </button>
        <button className={btnGhost} onClick={onZoomIn} title="Zoom In (Ctrl++)">
          <ZoomIn size={14} />
        </button>
      </div>

      {/* Zoom percentage */}
      <span className="text-[11px] font-mono text-[#64748B] min-w-[48px] text-center select-none">
        {Math.round(zoom * 100)}%
      </span>

      {/* Divider */}
      <div className="w-px h-5 mx-1" style={{ backgroundColor: '#1E293B' }} />

      {/* Center group: Toggles */}
      <div className="flex items-center gap-0.5">
        <button className={panMode ? btnActive : btnGhost} onClick={onTogglePan} title="Pan Mode (P)">
          <Hand size={14} />
        </button>
        <button className={showGrid ? btnActive : btnGhost} onClick={onToggleGrid} title="Toggle Grid (G)">
          <Grid3X3 size={14} />
        </button>
        <button className={showDimensions ? btnActive : btnGhost} onClick={onToggleDimensions} title="Toggle Dimensions (D)">
          <Ruler size={14} />
        </button>
        <button className={showAnnotations ? btnActive : btnGhost} onClick={onToggleAnnotations} title="Toggle Annotations">
          <Tag size={14} />
        </button>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right group: Export */}
      <div className="flex items-center gap-0.5">
        <div className="relative group">
          <button className={`${btnGhost} gap-0.5 px-1.5`} style={{ display: 'inline-flex' }}>
            <Download size={14} />
            <ChevronDown size={10} />
          </button>
          <div
            className="absolute right-0 top-full mt-1 hidden group-hover:block z-50 rounded-md overflow-hidden shadow-lg"
            style={{
              backgroundColor: '#111827',
              border: '1px solid #334155',
              minWidth: 140,
            }}
          >
            <button
              onClick={onExportSVG}
              className="block w-full text-left px-3 py-2 text-xs text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#1E2A3A] transition-colors"
            >
              Export as SVG
            </button>
            <button
              onClick={onExportPNG}
              className="block w-full text-left px-3 py-2 text-xs text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#1E2A3A] transition-colors"
            >
              Export as PNG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
