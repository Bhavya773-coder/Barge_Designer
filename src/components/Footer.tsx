import { motion } from 'framer-motion';

export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="w-full border-t border-[#1E293B]"
      style={{ backgroundColor: '#111827', padding: '48px 24px 24px' }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Left - Brand */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <img src="/logo-anchor.svg" alt="" className="w-5 h-5" />
              <span className="text-lg font-bold" style={{ color: '#00D4FF' }}>
                BargeForge
              </span>
            </div>
            <p className="text-sm" style={{ color: '#94A3B8' }}>
              AI-Powered Marine Engineering Design
            </p>
          </div>

          {/* Center - Links */}
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium" style={{ color: '#F1F5F9' }}>
              Resources
            </span>
            <span className="text-sm cursor-default" style={{ color: '#64748B' }}>
              Documentation
            </span>
            <span className="text-sm cursor-default" style={{ color: '#64748B' }}>
              Classification Rules
            </span>
            <span className="text-sm cursor-default" style={{ color: '#64748B' }}>
              About
            </span>
          </div>

          {/* Right - Tagline */}
          <div className="flex items-start md:justify-end">
            <p className="text-sm" style={{ color: '#64748B' }}>
              Built for marine engineers
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="pt-6 border-t border-[#1E293B] flex flex-col sm:flex-row items-center justify-between gap-2"
        >
          <p className="text-xs" style={{ color: '#64748B' }}>
            &copy; 2025 BargeForge. All rights reserved.
          </p>
          <p className="text-xs" style={{ color: '#64748B' }}>
            ABS · IRS · Lloyds
          </p>
        </div>
      </div>
    </motion.footer>
  );
}
