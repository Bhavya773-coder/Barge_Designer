import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { motion } from 'framer-motion';

export default function Navbar() {
  const location = useLocation();
  const navRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isDesigner = location.pathname === '/designer';
  if (isDesigner) return null;

  return (
    <motion.nav
      ref={navRef}
      initial={{ y: -56 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      className="fixed top-0 left-0 right-0 h-14 z-50 flex items-center justify-between px-6"
      style={{
        backgroundColor: scrolled ? 'rgba(11, 14, 20, 0.95)' : 'rgba(11, 14, 20, 0.9)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: scrolled ? '1px solid #334155' : '1px solid #1E293B',
        transition: 'background-color 0.3s, border-color 0.3s',
      }}
    >
      {/* Brand */}
      <Link to="/" className="flex items-center gap-2">
        <img src="/logo-anchor.svg" alt="" className="w-5 h-5" />
        <span
          className="text-lg font-bold tracking-tight"
          style={{ color: '#00D4FF', fontFamily: "'Inter', system-ui, sans-serif" }}
        >
          BargeForge
        </span>
      </Link>

      {/* Nav Links */}
      <div className="flex items-center gap-6">
        <Link
          to="/"
          className="text-sm font-medium transition-colors duration-150 hover:text-[#F1F5F9]"
          style={{ color: '#94A3B8' }}
        >
          Home
        </Link>
        <Link
          to="/designer"
          className="text-sm font-medium transition-colors duration-150 hover:text-[#F1F5F9]"
          style={{ color: '#94A3B8' }}
        >
          Designer
        </Link>
      </div>

      {/* CTA */}
      <Link
        to="/designer"
        className="text-sm font-semibold px-4 py-2 rounded-md transition-all duration-200 hover:shadow-[0_0_12px_rgba(0,212,255,0.2)]"
        style={{ backgroundColor: '#00D4FF', color: '#0B0E14' }}
      >
        Launch Designer
      </Link>
    </motion.nav>
  );
}
