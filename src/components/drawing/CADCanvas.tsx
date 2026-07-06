import { useState, useRef, useCallback, useEffect } from 'react';
import { PanelLeft, LayoutGrid, PanelTop } from 'lucide-react';
import type { BargeGeometry, BargeSpecs } from '@/engine/types';
import Toolbar from './Toolbar';
import ProfileView from './ProfileView';
import PlanView from './PlanView';
import CrossSectionView from './CrossSectionView';
import { exportToSVG, exportToPNG, getTimestamp } from './ExportUtils';
import type { ViewTab } from './ViewTabs';

interface CADCanvasProps {
  geometry: BargeGeometry;
  specs: BargeSpecs;
}

const viewDescriptions: Record<ViewTab, string> = {
  side: 'Hull profile showing LOA, Depth, Draft, and frame positions',
  plan: 'Deck plan showing openings, equipment, and spud wells',
  section: 'Midship section showing framing and tank arrangement',
};

const viewLabels: Record<ViewTab, string> = {
  side: 'Side Profile',
  plan: 'Plan View',
  section: 'Cross-Section',
};

export default function CADCanvas({ geometry, specs }: CADCanvasProps) {
  const [activeView, setActiveView] = useState<ViewTab>('side');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panMode, setPanMode] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [showDimensions, setShowDimensions] = useState(true);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [isPanning, setIsPanning] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);
  const panStartRef = useRef({ x: 0, y: 0 });

  const handleZoomIn = useCallback(() => setZoom((z) => Math.min(z * 1.25, 10)), []);
  const handleZoomOut = useCallback(() => setZoom((z) => Math.max(z / 1.25, 0.1)), []);
  const handleReset = useCallback(() => { setZoom(1); setPan({ x: 0, y: 0 }); }, []);

  // Mouse wheel zoom
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.8 : 1.25;
    setZoom((z) => Math.max(0.1, Math.min(10, z * delta)));
  }, []);

  // Pan handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 0 || e.button === 1) {
      setIsPanning(true);
      panStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    }
  }, [pan]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      setPan({ x: e.clientX - panStartRef.current.x, y: e.clientY - panStartRef.current.y });
    }
    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      setCursorPos({
        x: (e.clientX - rect.left - pan.x) / zoom,
        y: (e.clientY - rect.top - pan.y) / zoom,
      });
    }
  }, [isPanning, zoom, pan]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === '=' || e.key === '+') { e.preventDefault(); handleZoomIn(); }
        if (e.key === '-') { e.preventDefault(); handleZoomOut(); }
        if (e.key === '0') { e.preventDefault(); handleReset(); }
      } else {
        if (e.key === '1') setActiveView('side');
        if (e.key === '2') setActiveView('plan');
        if (e.key === '3') setActiveView('section');
        if (e.key === 'g' || e.key === 'G') setShowGrid((g) => !g);
        if (e.key === 'd' || e.key === 'D') setShowDimensions((d) => !d);
        if (e.key === 'p' || e.key === 'P') setPanMode((p) => !p);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleZoomIn, handleZoomOut, handleReset]);

  // Export functions - find SVG element in canvas
  const getSVGElement = useCallback((): SVGSVGElement | null => {
    if (!canvasRef.current) return null;
    return canvasRef.current.querySelector('svg');
  }, []);

  const handleExportSVG = useCallback(() => {
    const svg = getSVGElement();
    if (svg) {
      const ts = getTimestamp();
      exportToSVG(svg, `bargeforge_${specs.projectNumber}_${activeView}_${ts}.svg`);
    }
  }, [getSVGElement, activeView, specs.projectNumber]);

  const handleExportPNG = useCallback(() => {
    const svg = getSVGElement();
    if (svg) {
      const ts = getTimestamp();
      exportToPNG(svg, `bargeforge_${specs.projectNumber}_${activeView}_${ts}.png`);
    }
  }, [getSVGElement, activeView, specs.projectNumber]);

  // SVG transform for zoom/pan
  const svgStyle: React.CSSProperties = {
    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
    transformOrigin: 'center center',
    width: '100%',
    height: '100%',
  };

  return (
    <div className="flex flex-col flex-1 h-full overflow-hidden" style={{ backgroundColor: '#0D1117' }}>
      {/* Toolbar */}
      <Toolbar
        zoom={zoom}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onReset={handleReset}
        panMode={panMode}
        onTogglePan={() => setPanMode((p) => !p)}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((g) => !g)}
        showDimensions={showDimensions}
        onToggleDimensions={() => setShowDimensions((d) => !d)}
        showAnnotations={showAnnotations}
        onToggleAnnotations={() => setShowAnnotations((a) => !a)}
        onExportSVG={handleExportSVG}
        onExportPNG={handleExportPNG}
      />

      {/* View Tabs */}
      <div
        className="flex items-center gap-0 px-4 select-none"
        style={{ height: 40, backgroundColor: '#0D1117', borderBottom: '1px solid #1E293B' }}
      >
        {(['side', 'plan', 'section'] as ViewTab[]).map((view) => (
          <button
            key={view}
            onClick={() => setActiveView(view)}
            className="flex items-center gap-1.5 px-4 py-2 text-sm transition-colors duration-150"
            style={{
              color: activeView === view ? '#00D4FF' : '#64748B',
              borderBottom: activeView === view ? '2px solid #00D4FF' : '2px solid transparent',
              backgroundColor: activeView === view ? 'rgba(0,212,255,0.04)' : 'transparent',
            }}
            onMouseEnter={(e) => {
              if (activeView !== view) (e.currentTarget as HTMLElement).style.color = '#94A3B8';
            }}
            onMouseLeave={(e) => {
              if (activeView !== view) (e.currentTarget as HTMLElement).style.color = '#64748B';
            }}
          >
            {view === 'side' && <PanelLeft size={14} />}
            {view === 'plan' && <LayoutGrid size={14} />}
            {view === 'section' && <PanelTop size={14} />}
            {viewLabels[view]}
          </button>
        ))}
        <span className="ml-auto text-xs" style={{ color: '#64748B' }}>
          {viewDescriptions[activeView]}
        </span>
      </div>

      {/* Canvas Area */}
      <div
        ref={canvasRef}
        className="flex-1 relative overflow-hidden"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={handleReset}
        style={{
          backgroundColor: '#0D1117',
          cursor: isPanning ? 'grabbing' : panMode ? 'grab' : 'crosshair',
        }}
      >
        <div className="absolute inset-0 flex items-center justify-center" style={svgStyle}>
          <div className="w-full h-full">
            {activeView === 'side' && (
              <ProfileView geometry={geometry} specs={specs} showGrid={showGrid} showDimensions={showDimensions} />
            )}
            {activeView === 'plan' && (
              <PlanView geometry={geometry} specs={specs} showGrid={showGrid} showDimensions={showDimensions} />
            )}
            {activeView === 'section' && (
              <CrossSectionView geometry={geometry} specs={specs} showGrid={showGrid} showDimensions={showDimensions} />
            )}
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div
        className="flex items-center justify-between px-4 select-none"
        style={{ height: 28, backgroundColor: '#111827', borderTop: '1px solid #1E293B' }}
      >
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#22C55E' }} />
          <span className="text-[11px]" style={{ color: '#22C55E' }}>Drawing up to date</span>
          <span className="text-[11px] ml-2" style={{ color: '#64748B' }}>{viewLabels[activeView]}</span>
          <span className="text-[11px] ml-4 font-mono" style={{ color: '#00D4FF' }}>
            Δ: {geometry.displacement.toFixed(0)}t | Cb: {geometry.blockCoefficient.toFixed(2)} | GM: {geometry.gmEstimate.toFixed(2)}m
          </span>
        </div>
        <span className="text-[11px] font-mono" style={{ color: '#64748B' }}>Scale: Auto</span>
        <span className="text-[11px] font-mono" style={{ color: '#64748B' }}>
          X: {cursorPos.x.toFixed(1)} | Y: {cursorPos.y.toFixed(1)} m
        </span>
      </div>
    </div>
  );
}
