import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import {
  Download,
  RotateCcw,
  HelpCircle,
  FileInput,
  ChevronLeft,
  Upload,
} from 'lucide-react';
import type { BargeSpecs } from '@/engine/types';
import { defaultBargeSpecs } from '@/engine/defaultSpecs';
import { computeGeometry } from '@/engine/geometry';
import { validateDesign } from '@/engine/validationRules';
import { exportToJSON, getTimestamp } from '@/components/drawing/ExportUtils';
import SpecForm from '@/components/form/SpecForm';
import CADCanvas from '@/components/drawing/CADCanvas';
import ReportPanel from '@/components/report/ReportPanel';

export default function Designer() {
  const navigate = useNavigate();
  const [specs, setSpecs] = useState<BargeSpecs>(defaultBargeSpecs);
  const [mobileFormOpen, setMobileFormOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Debounced geometry computation (200ms)
  const geometry = useMemo(() => {
    return computeGeometry(specs);
  }, [specs]);

  // Validation computation
  const validation = useMemo(() => {
    return validateDesign(specs, geometry);
  }, [specs, geometry]);

  // Auto-save to localStorage every 5s of inactivity
  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem('bargeforge-specs', JSON.stringify(specs));
    }, 5000);
    return () => clearTimeout(timer);
  }, [specs]);

  // Load saved specs on mount
  useEffect(() => {
    const saved = localStorage.getItem('bargeforge-specs');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSpecs((prev) => ({ ...prev, ...parsed }));
      } catch {
        // Ignore invalid saved data
      }
    }
  }, []);

  const handleSpecsChange = useCallback((newSpecs: BargeSpecs) => {
    setSpecs(newSpecs);
  }, []);

  const handleExportJSON = useCallback(() => {
    const ts = getTimestamp();
    exportToJSON(specs, `bargeforge_specs_${specs.projectNumber || 'draft'}_${ts}.json`);
  }, [specs]);

  const handleImportJSON = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        // Basic validation of import structure
        if (parsed.loa && parsed.beam && parsed.depth) {
          setSpecs((prev) => ({ ...prev, ...parsed }));
          alert('Specifications imported successfully.');
        } else {
          alert('Invalid specification file. Missing required dimensions.');
        }
      } catch (err) {
        alert('Failed to parse specification JSON file.');
      }
    };
    reader.readAsText(file);
    // Reset file input value so same file can be imported again
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const triggerImport = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleReset = useCallback(() => {
    if (window.confirm('Clear all specifications and reset to defaults?')) {
      setSpecs(defaultBargeSpecs);
      localStorage.removeItem('bargeforge-specs');
    }
  }, []);

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden" style={{ backgroundColor: '#0B0E14' }}>
      {/* Hidden file input for import */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImportJSON}
        accept=".json"
        style={{ display: 'none' }}
      />

      {/* ====== DESIGNER NAVBAR ====== */}
      <motion.header
        initial={{ y: -56 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        className="flex-shrink-0 flex items-center justify-between px-4"
        style={{
          height: 56,
          backgroundColor: 'rgba(11, 14, 20, 0.95)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: '1px solid #1E293B',
          zIndex: 50,
        }}
      >
        {/* Left: Brand + Designer label */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 text-sm transition-colors hover:opacity-80"
            style={{ color: '#94A3B8' }}
          >
            <ChevronLeft size={16} />
            <span className="hidden sm:inline">Home</span>
          </button>
          <div className="w-px h-5" style={{ backgroundColor: '#1E293B' }} />
          <div className="flex items-center gap-2">
            <span className="text-base font-bold" style={{ color: '#00D4FF' }}>BargeForge</span>
            <span
              className="text-[11px] px-2 py-0.5 rounded-full font-medium"
              style={{ backgroundColor: 'rgba(0,212,255,0.08)', color: '#00D4FF' }}
            >
              Designer
            </span>
          </div>
        </div>

        {/* Right: Tools */}
        <div className="flex items-center gap-1">
          {/* Mobile form toggle */}
          <button
            onClick={() => setMobileFormOpen(!mobileFormOpen)}
            className="md:hidden flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded transition-colors"
            style={{ color: '#00D4FF', border: '1px solid #00D4FF', backgroundColor: 'rgba(0,212,255,0.04)' }}
          >
            <FileInput size={13} />
            <span>Specs</span>
          </button>

          {/* Reset button */}
          <button
            onClick={handleReset}
            className="hidden sm:flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded transition-colors"
            style={{ color: '#64748B', backgroundColor: 'transparent' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#EF4444'; e.currentTarget.style.backgroundColor = '#1E2A3A'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = '#64748B'; e.currentTarget.style.backgroundColor = 'transparent'; }}
            title="Reset All"
          >
            <RotateCcw size={14} />
            <span className="hidden lg:inline">Reset</span>
          </button>

          {/* Import JSON button */}
          <button
            onClick={triggerImport}
            className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded transition-colors"
            style={{ color: '#94A3B8', backgroundColor: 'transparent' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#00D4FF'; e.currentTarget.style.backgroundColor = '#1E2A3A'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = '#94A3B8'; e.currentTarget.style.backgroundColor = 'transparent'; }}
            title="Import Specs JSON"
          >
            <Upload size={14} />
            <span className="hidden sm:inline">Import</span>
          </button>

          {/* Export dropdown */}
          <div className="relative group">
            <button
              className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded transition-colors"
              style={{ color: '#00D4FF', border: '1px solid #00D4FF', backgroundColor: 'transparent' }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(0,212,255,0.08)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              <Download size={13} />
              <span className="hidden sm:inline">Export</span>
            </button>
            <div
              className="absolute right-0 top-full mt-1 hidden group-hover:block z-50 rounded-md overflow-hidden shadow-lg"
              style={{
                backgroundColor: '#111827',
                border: '1px solid #334155',
                minWidth: 160,
              }}
            >
              <button
                onClick={handleExportJSON}
                className="block w-full text-left px-3 py-2 text-xs transition-colors"
                style={{ color: '#94A3B8' }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#F1F5F9'; e.currentTarget.style.backgroundColor = '#1E2A3A'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#94A3B8'; e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                Export Specs as JSON
              </button>
            </div>
          </div>

          <button
            className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded transition-colors"
            style={{ color: '#64748B', backgroundColor: 'transparent' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#F1F5F9'; e.currentTarget.style.backgroundColor = '#1E2A3A'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = '#64748B'; e.currentTarget.style.backgroundColor = 'transparent'; }}
          >
            <HelpCircle size={14} />
            <span className="hidden lg:inline">Help</span>
          </button>
        </div>
      </motion.header>

      {/* ====== MAIN CONTENT ====== */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Form Panel - Desktop: always visible, Mobile: slide up from bottom */}
        <motion.aside
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number], delay: 0.1 }}
          className={`
            absolute md:relative z-40 md:z-auto
            w-full md:w-[35%] md:min-w-[360px] md:max-w-[480px]
            h-[85vh] md:h-full
            transition-transform duration-300 ease-out
            ${mobileFormOpen ? 'translate-y-0' : 'translate-y-full md:translate-y-0'}
          `}
          style={{
            backgroundColor: '#111827',
            borderRight: '1px solid #1E293B',
            bottom: 0,
            left: 0,
            borderRadius: '12px 12px 0 0',
          }}
        >
          {/* Mobile drag handle */}
          <div
            className="md:hidden flex justify-center pt-2 pb-1 cursor-pointer"
            onClick={() => setMobileFormOpen(false)}
          >
            <div className="w-10 h-1 rounded-full" style={{ backgroundColor: '#334155' }} />
          </div>
          <SpecForm
            specs={specs}
            onChange={handleSpecsChange}
            geometry={geometry}
            validation={validation}
            onOpenReport={() => setIsReportOpen(true)}
          />
        </motion.aside>

        {/* Mobile overlay */}
        {mobileFormOpen && (
          <div
            className="absolute inset-0 z-30 md:hidden"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={() => setMobileFormOpen(false)}
          />
        )}

        {/* Canvas Area */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="flex-1 h-full"
        >
          <CADCanvas geometry={geometry} specs={specs} />
        </motion.div>
      </div>

      {/* AI Report slide-over panel */}
      <ReportPanel
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        specs={specs}
        geometry={geometry}
        validation={validation}
      />
    </div>
  );
}
