import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Clock,
  ShieldAlert,
  RefreshCw,
  FileInput,
  Cpu,
  Ruler,
  Check,
  FileCode,
  Image,
  ChevronDown,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

/* ─── Hero Section (GSAP-driven, isolated) ─── */
function HeroSection() {
  const heroRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.3 });

      tl.to(eyebrowRef.current, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' })
        .to(titleRef.current, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.2')
        .to(subtitleRef.current, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '-=0.2')
        .to(ctaRef.current, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '-=0.2')
        .to(scrollIndicatorRef.current, { opacity: 0.4, duration: 0.5, ease: 'power3.out' }, '-=0.1');
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative min-h-[100dvh] flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src="/hero-bg-landing.jpg"
          alt=""
          className="w-full h-full object-cover"
          style={{ opacity: 0.35 }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #0B0E14 0%, rgba(11,14,20,0.7) 30%, rgba(11,14,20,0.5) 60%, #0B0E14 100%)',
          }}
        />
      </div>

      {/* Grid Overlay */}
      <div
        className="absolute inset-0 z-[1] pointer-events-none"
        style={{
          backgroundImage: `
            repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(0,212,255,0.03) 39px, rgba(0,212,255,0.03) 40px),
            repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(0,212,255,0.03) 39px, rgba(0,212,255,0.03) 40px)
          `,
        }}
      />

      {/* Content */}
      <div className="relative z-10 max-w-[800px] mx-auto px-6 text-center" style={{ paddingTop: '10vh' }}>
        {/* Eyebrow */}
        <div ref={eyebrowRef} className="opacity-0 translate-y-4 mb-4">
          <span
            className="text-xs font-semibold uppercase tracking-[0.15em]"
            style={{ color: '#00D4FF' }}
          >
            AI-Powered Marine Engineering
          </span>
        </div>

        {/* Title */}
        <h1
          ref={titleRef}
          className="opacity-0 translate-y-8 text-4xl sm:text-5xl font-bold leading-[1.1] tracking-tight"
          style={{
            color: '#F1F5F9',
            textShadow: '0 0 40px rgba(0, 212, 255, 0.1)',
            letterSpacing: '-0.02em',
          }}
        >
          Design Barges in Minutes,
          <br />
          Not Days
        </h1>

        {/* Subtitle */}
        <p
          ref={subtitleRef}
          className="opacity-0 translate-y-5 mt-5 mx-auto max-w-[560px] text-base sm:text-lg leading-relaxed"
          style={{ color: '#94A3B8' }}
        >
          Enter your barge specifications. Our AI generates professional 2D technical drawings — side
          profile, plan view, and cross-section — instantly.
        </p>

        {/* CTA Buttons */}
        <div ref={ctaRef} className="opacity-0 translate-y-5 mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/designer"
            className="px-8 py-3.5 text-base font-semibold rounded-md transition-all duration-200 hover:scale-[1.02]"
            style={{
              backgroundColor: '#00D4FF',
              color: '#0B0E14',
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLElement).style.boxShadow = '0 0 30px rgba(0, 212, 255, 0.3)';
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLElement).style.boxShadow = 'none';
            }}
          >
            Launch Designer
          </Link>
          <a
            href="#features"
            className="px-8 py-3.5 text-base font-medium rounded-md border transition-all duration-200"
            style={{
              borderColor: '#00D4FF',
              color: '#00D4FF',
              backgroundColor: 'transparent',
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLElement).style.backgroundColor = 'rgba(0, 212, 255, 0.08)';
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLElement).style.backgroundColor = 'transparent';
            }}
          >
            View Documentation
          </a>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div
        ref={scrollIndicatorRef}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 opacity-0"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ChevronDown className="w-6 h-6" style={{ color: '#94A3B8' }} />
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Problem Statement Section ─── */
const painPoints = [
  {
    icon: Clock,
    title: 'Days of CAD Work',
    desc: 'Manual 2D drafting takes 3-5 days per barge design',
  },
  {
    icon: ShieldAlert,
    title: 'Classification Compliance',
    desc: 'ABS, IRS, and Lloyds rules require precise bulkhead placement and frame calculations',
  },
  {
    icon: RefreshCw,
    title: 'Revision Cycles',
    desc: 'Each spec change requires redrawing multiple views from scratch',
  },
];

function ProblemSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(leftRef.current, {
        y: 30,
        opacity: 0,
        duration: 0.5,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
        },
      });

      if (cardsRef.current) {
        gsap.from(cardsRef.current.children, {
          x: 30,
          opacity: 0,
          duration: 0.4,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 px-6" style={{ backgroundColor: '#0B0E14' }}>
      <div className="max-w-[1000px] mx-auto">
        {/* Section Label */}
        <span
          className="text-xs font-semibold uppercase tracking-[0.12em] mb-8 block"
          style={{ color: '#00D4FF' }}
        >
          The Problem
        </span>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Left Column */}
          <div ref={leftRef}>
            <h2
              className="text-2xl font-semibold leading-tight mb-4"
              style={{ color: '#F1F5F9' }}
            >
              Manual barge design is slow, expensive, and error-prone
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: '#94A3B8' }}>
              Marine engineers spend days drawing hull profiles, calculating frame spacing, and
              ensuring compliance with classification society rules. A single misplaced bulkhead or
              incorrect frame spacing can cost weeks of revisions.
            </p>
          </div>

          {/* Right Column — Pain Point Cards */}
          <div ref={cardsRef} className="flex flex-col gap-4">
            {painPoints.map((item) => (
              <div
                key={item.title}
                className="p-5 rounded-md border transition-all duration-200"
                style={{
                  backgroundColor: '#111827',
                  borderColor: '#1E293B',
                }}
              >
                <div className="flex items-start gap-3">
                  <item.icon className="w-5 h-5 mt-0.5 shrink-0" style={{ color: '#EF4444' }} />
                  <div>
                    <h4 className="text-sm font-semibold mb-1" style={{ color: '#F1F5F9' }}>
                      {item.title}
                    </h4>
                    <p className="text-[13px] leading-relaxed" style={{ color: '#94A3B8' }}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── How It Works Section ─── */
const steps = [
  {
    num: '01',
    icon: FileInput,
    title: 'Enter Specifications',
    desc: 'Fill in your barge parameters — dimensions, cargo type, framing system, bulkhead placement, and classification requirements.',
  },
  {
    num: '02',
    icon: Cpu,
    title: 'AI Processes Design',
    desc: 'The system calculates hull geometry, frame positions, tank volumes, and stability parameters based on your inputs and marine engineering principles.',
  },
  {
    num: '03',
    icon: Ruler,
    title: 'Get 2D Drawings',
    desc: 'Instantly receive professional technical drawings — side profile, plan view, and cross-section — ready for classification review.',
  },
];

function HowItWorksSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (cardsRef.current) {
        gsap.from(cardsRef.current.children, {
          y: 40,
          opacity: 0,
          duration: 0.5,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 px-6" style={{ backgroundColor: '#111827' }}>
      <div className="max-w-[1100px] mx-auto">
        <h2
          className="text-2xl font-semibold text-center mb-16"
          style={{ color: '#F1F5F9' }}
        >
          From Concept to Drawing in Three Steps
        </h2>

        <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((step, i) => (
            <div
              key={step.num}
              className="relative p-8 rounded-lg border transition-all duration-300 hover:-translate-y-0.5"
              style={{
                backgroundColor: '#1A2332',
                borderColor: '#1E293B',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0, 212, 255, 0.3)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = '#1E293B';
              }}
            >
              {/* Step number watermark */}
              <span
                className="absolute top-4 right-4 text-5xl font-bold font-mono"
                style={{ color: 'rgba(0, 212, 255, 0.15)' }}
              >
                {step.num}
              </span>

              {/* Icon */}
              <div className="mb-4">
                <step.icon className="w-8 h-8" style={{ color: '#00D4FF' }} />
              </div>

              {/* Title */}
              <h4 className="text-sm font-semibold mb-2" style={{ color: '#F1F5F9' }}>
                {step.title}
              </h4>

              {/* Description */}
              <p className="text-sm leading-relaxed" style={{ color: '#94A3B8' }}>
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Feature Showcase Section ─── */
const featureBullets = [
  'Side profile with hull geometry and draft waterline',
  'Top plan view with deck layout and openings',
  'Cross-section showing framing and tank divisions',
];

const paramPills = [
  'Dimensions',
  'Cargo Specs',
  'Framing',
  'Bulkheads',
  'Bow/Stern',
  'Mooring',
  'Spud Wells',
];

function FeatureSection() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.feature-row').forEach((row) => {
        const mockup = row.querySelector('.feature-mockup');
        const text = row.querySelector('.feature-text');

        if (mockup) {
          gsap.from(mockup, {
            x: row.classList.contains('feature-reversed') ? 40 : -40,
            opacity: 0,
            duration: 0.6,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 75%',
            },
          });
        }
        if (text) {
          gsap.from(text, {
            x: row.classList.contains('feature-reversed') ? -40 : 40,
            opacity: 0,
            duration: 0.6,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 75%',
            },
          });
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="features" className="py-24 px-6" style={{ backgroundColor: '#0B0E14' }}>
      <div className="max-w-[1200px] mx-auto">
        <h2
          className="text-2xl font-semibold text-center mb-16"
          style={{ color: '#F1F5F9' }}
        >
          Professional CAD Output, Zero Manual Work
        </h2>

        {/* Feature 1: Real-Time Drawing */}
        <div className="feature-row grid grid-cols-1 lg:grid-cols-5 gap-10 items-center mb-20">
          <div className="feature-mockup lg:col-span-3">
            <div
              className="rounded-lg border overflow-hidden transition-shadow duration-300 hover:shadow-[0_0_20px_rgba(0,212,255,0.15)]"
              style={{ backgroundColor: '#1A2332', borderColor: '#1E293B', aspectRatio: '16/10' }}
            >
              {/* Mock SVG barge drawing */}
              <svg viewBox="0 0 500 312" className="w-full h-full" style={{ backgroundColor: '#0D1117' }}>
                {/* Hull outline */}
                <path
                  d="M 60 180 Q 60 240 120 250 L 400 250 Q 450 240 460 180 L 460 160 L 60 160 Z"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                {/* Deck line */}
                <line x1="60" y1="160" x2="460" y2="160" stroke="#E2E8F0" strokeWidth="1" />
                {/* Waterline */}
                <line x1="40" y1="200" x2="480" y2="200" stroke="#00D4FF" strokeWidth="1.5" />
                {/* Frame lines */}
                <line x1="150" y1="160" x2="150" y2="245" stroke="#475569" strokeWidth="0.75" strokeDasharray="4 3" />
                <line x1="240" y1="160" x2="240" y2="248" stroke="#475569" strokeWidth="0.75" strokeDasharray="4 3" />
                <line x1="330" y1="160" x2="330" y2="246" stroke="#475569" strokeWidth="0.75" strokeDasharray="4 3" />
                {/* Bulkhead */}
                <line x1="200" y1="160" x2="200" y2="247" stroke="#F97316" strokeWidth="1.5" />
                {/* Dimension arrows */}
                <line x1="60" y1="275" x2="460" y2="275" stroke="#94A3B8" strokeWidth="0.75" />
                <polygon points="60,275 65,272 65,278" fill="#94A3B8" />
                <polygon points="460,275 455,272 455,278" fill="#94A3B8" />
                <text x="260" y="290" fill="#94A3B8" fontSize="10" textAnchor="middle" fontFamily="JetBrains Mono, monospace">
                  LOA
                </text>
                {/* Title block */}
                <rect x="350" y="210" width="110" height="35" fill="none" stroke="#475569" strokeWidth="0.5" />
                <text x="405" y="225" fill="#64748B" fontSize="7" textAnchor="middle" fontFamily="Inter, sans-serif">
                  BARGEFORGE
                </text>
                <text x="405" y="237" fill="#64748B" fontSize="6" textAnchor="middle" fontFamily="Inter, sans-serif">
                  SIDE PROFILE
                </text>
              </svg>
            </div>
          </div>
          <div className="feature-text lg:col-span-2">
            <h3 className="text-lg font-semibold mb-3" style={{ color: '#F1F5F9' }}>
              Live CAD-Style Drawings
            </h3>
            <p className="text-sm leading-relaxed mb-4" style={{ color: '#94A3B8' }}>
              Watch your barge take shape in real-time. The canvas renders professional technical
              drawings with dimension lines, annotations, hatching patterns, and a standard title
              block — just like AutoCAD.
            </p>
            <ul className="space-y-2">
              {featureBullets.map((b) => (
                <li key={b} className="flex items-start gap-2 text-sm" style={{ color: '#94A3B8' }}>
                  <Check className="w-4 h-4 mt-0.5 shrink-0" style={{ color: '#22C55E' }} />
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Feature 2: Comprehensive Parameters */}
        <div className="feature-row feature-reversed grid grid-cols-1 lg:grid-cols-5 gap-10 items-center mb-20">
          <div className="feature-text lg:col-span-2 order-2 lg:order-1">
            <h3 className="text-lg font-semibold mb-3" style={{ color: '#F1F5F9' }}>
              Every Parameter That Matters
            </h3>
            <p className="text-sm leading-relaxed mb-4" style={{ color: '#94A3B8' }}>
              From LOA and beam to spud well coordinates and collision bulkhead placement. The form
              covers all parameters required by major classification societies.
            </p>
            <div className="flex flex-wrap gap-2">
              {paramPills.map((pill) => (
                <span
                  key={pill}
                  className="px-3 py-1 text-xs rounded-full border"
                  style={{
                    backgroundColor: '#1A2332',
                    borderColor: '#334155',
                    color: '#94A3B8',
                  }}
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>
          <div className="feature-mockup lg:col-span-3 order-1 lg:order-2">
            <div
              className="rounded-lg border overflow-hidden p-5 transition-shadow duration-300 hover:shadow-[0_0_20px_rgba(0,212,255,0.15)]"
              style={{ backgroundColor: '#1A2332', borderColor: '#1E293B' }}
            >
              <div className="space-y-3">
                {[
                  { label: 'Length Overall (LOA)', value: '76.00 m' },
                  { label: 'Beam (Moulded)', value: '22.00 m' },
                  { label: 'Depth (Moulded)', value: '5.50 m' },
                  { label: 'Design Draft', value: '3.80 m' },
                  { label: 'Cargo Hold Length', value: '52.00 m' },
                  { label: 'Frame Spacing', value: '2.50 m' },
                ].map((field) => (
                  <div
                    key={field.label}
                    className="flex items-center justify-between px-3 py-2 rounded border"
                    style={{ backgroundColor: '#0D1117', borderColor: '#1E293B' }}
                  >
                    <span className="text-xs" style={{ color: '#94A3B8' }}>
                      {field.label}
                    </span>
                    <span
                      className="text-xs font-mono font-medium"
                      style={{ color: '#00D4FF' }}
                    >
                      {field.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Feature 3: Export */}
        <div className="feature-row grid grid-cols-1 lg:grid-cols-5 gap-10 items-center">
          <div className="feature-mockup lg:col-span-3">
            <div className="flex flex-col sm:flex-row gap-4">
              <div
                className="flex-1 rounded-lg border p-6 transition-shadow duration-300 hover:shadow-[0_0_20px_rgba(0,212,255,0.15)]"
                style={{ backgroundColor: '#1A2332', borderColor: '#1E293B' }}
              >
                <FileCode className="w-8 h-8 mb-3" style={{ color: '#00D4FF' }} />
                <h4 className="text-sm font-semibold mb-1" style={{ color: '#F1F5F9' }}>
                  SVG Vector
                </h4>
                <p className="text-xs" style={{ color: '#64748B' }}>
                  Edit in AutoCAD, Illustrator
                </p>
              </div>
              <div
                className="flex-1 rounded-lg border p-6 transition-shadow duration-300 hover:shadow-[0_0_20px_rgba(0,212,255,0.15)]"
                style={{ backgroundColor: '#1A2332', borderColor: '#1E293B' }}
              >
                <Image className="w-8 h-8 mb-3" style={{ color: '#00D4FF' }} />
                <h4 className="text-sm font-semibold mb-1" style={{ color: '#F1F5F9' }}>
                  PNG Raster
                </h4>
                <p className="text-xs" style={{ color: '#64748B' }}>
                  For reports & presentations
                </p>
              </div>
            </div>
          </div>
          <div className="feature-text lg:col-span-2">
            <h3 className="text-lg font-semibold mb-3" style={{ color: '#F1F5F9' }}>
              Export Production-Ready Files
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: '#94A3B8' }}>
              Download your drawings as SVG for further editing in CAD software, or as PNG for
              reports and presentations. Both formats include the full title block and scale
              indicator.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Drawing Preview Teaser Section ─── */
function DrawingPreviewSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (cardsRef.current) {
        gsap.from(cardsRef.current.children, {
          y: 30,
          opacity: 0,
          duration: 0.5,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-20 px-6" style={{ backgroundColor: '#111827' }}>
      <div className="max-w-[1100px] mx-auto">
        <h2
          className="text-2xl font-semibold text-center mb-2"
          style={{ color: '#F1F5F9' }}
        >
          See What BargeForge Generates
        </h2>
        <p className="text-sm text-center mb-12" style={{ color: '#94A3B8' }}>
          A preview of the three standard views
        </p>

        <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Side Profile */}
          <div
            className="rounded-lg border overflow-hidden"
            style={{ backgroundColor: '#0D1117', borderColor: '#1E293B' }}
          >
            <div
              className="px-4 py-3 text-xs font-semibold uppercase border-b"
              style={{ color: '#64748B', borderColor: '#1E293B' }}
            >
              Side Profile
            </div>
            <div className="p-4" style={{ aspectRatio: '4/3' }}>
              <svg viewBox="0 0 240 180" className="w-full h-full">
                {/* Hull */}
                <path
                  d="M 30 100 Q 30 145 70 152 L 190 152 Q 220 145 225 100 L 225 85 L 30 85 Z"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
                {/* Deck */}
                <line x1="30" y1="85" x2="225" y2="85" stroke="#E2E8F0" strokeWidth="0.8" />
                {/* Waterline */}
                <line x1="20" y1="115" x2="235" y2="115" stroke="#00D4FF" strokeWidth="1" />
                {/* Frames */}
                <line x1="70" y1="85" x2="70" y2="149" stroke="#475569" strokeWidth="0.6" strokeDasharray="3 2" />
                <line x1="110" y1="85" x2="110" y2="151" stroke="#475569" strokeWidth="0.6" strokeDasharray="3 2" />
                <line x1="150" y1="85" x2="150" y2="150" stroke="#475569" strokeWidth="0.6" strokeDasharray="3 2" />
                <line x1="190" y1="85" x2="190" y2="148" stroke="#475569" strokeWidth="0.6" strokeDasharray="3 2" />
                {/* Bulkhead */}
                <line x1="90" y1="85" x2="90" y2="150" stroke="#F97316" strokeWidth="1" />
                {/* Dimension arrows */}
                <line x1="30" y1="168" x2="225" y2="168" stroke="#94A3B8" strokeWidth="0.6" />
                <polygon points="30,168 33,166 33,170" fill="#94A3B8" />
                <polygon points="225,168 222,166 222,170" fill="#94A3B8" />
              </svg>
            </div>
            <div
              className="px-4 py-2 text-[11px] border-t"
              style={{ color: '#64748B', borderColor: '#1E293B' }}
            >
              Generated automatically from specs
            </div>
          </div>

          {/* Plan View */}
          <div
            className="rounded-lg border overflow-hidden"
            style={{ backgroundColor: '#0D1117', borderColor: '#1E293B' }}
          >
            <div
              className="px-4 py-3 text-xs font-semibold uppercase border-b"
              style={{ color: '#64748B', borderColor: '#1E293B' }}
            >
              Plan View
            </div>
            <div className="p-4" style={{ aspectRatio: '4/3' }}>
              <svg viewBox="0 0 240 180" className="w-full h-full">
                {/* Deck outline */}
                <rect
                  x="30"
                  y="35"
                  width="180"
                  height="110"
                  rx="8"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
                {/* Centerline */}
                <line
                  x1="30"
                  y1="90"
                  x2="210"
                  y2="90"
                  stroke="#EF4444"
                  strokeWidth="0.8"
                  strokeDasharray="6 3 2 3"
                />
                {/* Hatches */}
                <circle cx="80" cy="65" r="10" fill="none" stroke="#22C55E" strokeWidth="1" />
                <circle cx="130" cy="65" r="10" fill="none" stroke="#22C55E" strokeWidth="1" />
                <circle cx="105" cy="115" r="10" fill="none" stroke="#22C55E" strokeWidth="1" />
                {/* Mooring points */}
                <circle cx="30" cy="35" r="4" fill="#EAB308" />
                <circle cx="210" cy="35" r="4" fill="#EAB308" />
                <circle cx="30" cy="145" r="4" fill="#EAB308" />
                <circle cx="210" cy="145" r="4" fill="#EAB308" />
                {/* Frame lines */}
                <line x1="75" y1="35" x2="75" y2="145" stroke="#475569" strokeWidth="0.5" strokeDasharray="3 2" />
                <line x1="120" y1="35" x2="120" y2="145" stroke="#475569" strokeWidth="0.5" strokeDasharray="3 2" />
                <line x1="165" y1="35" x2="165" y2="145" stroke="#475569" strokeWidth="0.5" strokeDasharray="3 2" />
              </svg>
            </div>
            <div
              className="px-4 py-2 text-[11px] border-t"
              style={{ color: '#64748B', borderColor: '#1E293B' }}
            >
              Generated automatically from specs
            </div>
          </div>

          {/* Cross-Section */}
          <div
            className="rounded-lg border overflow-hidden"
            style={{ backgroundColor: '#0D1117', borderColor: '#1E293B' }}
          >
            <div
              className="px-4 py-3 text-xs font-semibold uppercase border-b"
              style={{ color: '#64748B', borderColor: '#1E293B' }}
            >
              Cross-Section
            </div>
            <div className="p-4" style={{ aspectRatio: '4/3' }}>
              <svg viewBox="0 0 240 180" className="w-full h-full">
                {/* Outer hull */}
                <rect
                  x="50"
                  y="40"
                  width="140"
                  height="110"
                  rx="4"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
                {/* Inner (tank top) */}
                <rect
                  x="60"
                  y="100"
                  width="120"
                  height="45"
                  rx="2"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="0.8"
                />
                {/* Hatching pattern */}
                <defs>
                  <pattern id="hatch" patternUnits="userSpaceOnUse" width="8" height="8">
                    <path d="M 0 8 L 8 0" stroke="#475569" strokeWidth="0.5" opacity="0.4" />
                  </pattern>
                </defs>
                <rect x="62" y="102" width="116" height="41" fill="url(#hatch)" opacity="0.3" />
                {/* Frame lines */}
                <line x1="50" y1="70" x2="190" y2="70" stroke="#475569" strokeWidth="0.6" strokeDasharray="3 2" />
                <line x1="50" y1="100" x2="190" y2="100" stroke="#475569" strokeWidth="0.6" strokeDasharray="3 2" />
                {/* Bulkhead */}
                <line x1="120" y1="40" x2="120" y2="150" stroke="#F97316" strokeWidth="1" />
                {/* Centerline */}
                <line
                  x1="120"
                  y1="35"
                  x2="120"
                  y2="155"
                  stroke="#EF4444"
                  strokeWidth="0.8"
                  strokeDasharray="6 3 2 3"
                />
              </svg>
            </div>
            <div
              className="px-4 py-2 text-[11px] border-t"
              style={{ color: '#64748B', borderColor: '#1E293B' }}
            >
              Generated automatically from specs
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── CTA Section ─── */
function CTASection() {
  return (
    <section
      className="py-24 px-6"
      style={{
        background: 'linear-gradient(180deg, #111827 0%, #0B0E14 100%)',
      }}
    >
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        className="max-w-[600px] mx-auto text-center"
      >
        <h2 className="text-3xl font-bold mb-3" style={{ color: '#F1F5F9' }}>
          Ready to Design Your Barge?
        </h2>
        <p className="text-base mb-8" style={{ color: '#94A3B8' }}>
          Launch the designer and generate your first technical drawing in under 5 minutes.
        </p>
        <Link
          to="/designer"
          className="inline-block px-8 py-4 text-lg font-semibold rounded-md transition-all duration-200 hover:scale-[1.03]"
          style={{
            backgroundColor: '#00D4FF',
            color: '#0B0E14',
          }}
          onMouseEnter={(e) => {
            (e.target as HTMLElement).style.boxShadow = '0 0 30px rgba(0, 212, 255, 0.3)';
          }}
          onMouseLeave={(e) => {
            (e.target as HTMLElement).style.boxShadow = 'none';
          }}
        >
          Launch BargeForge Designer
        </Link>
        <p className="mt-6 text-xs" style={{ color: '#64748B' }}>
          Compliant with ABS, IRS, and Lloyds classification rules
        </p>
        <div className="flex items-center justify-center gap-4 mt-3">
          {['ABS', 'IRS', 'Lloyds'].map((society) => (
            <span key={society} className="text-xs font-medium" style={{ color: '#64748B' }}>
              {society}
            </span>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

/* ─── Main Landing Page ─── */
export default function Home() {
  return (
    <>
      <HeroSection />
      <ProblemSection />
      <HowItWorksSection />
      <FeatureSection />
      <DrawingPreviewSection />
      <CTASection />
    </>
  );
}
