'use client';

import Link from 'next/link';
import { useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  useMotionValue,
  useSpring,
  type MotionValue,
} from 'motion/react';
import {
  Venus,
  Mars,
  Baby,
  ShoppingBag,
  Footprints,
  Gem,
  Layers,
  Briefcase,
  Heart,
  Star,
  Tag,
  Package,
  Sparkles,
  Crown,
  Shirt,
  type LucideIcon,
} from 'lucide-react';

// ─── Easing ──────────────────────────────────────────────────────────────────
const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: 'spring', stiffness: 340, damping: 26 } as const;

// ─── Category grid data ───────────────────────────────────────────────────────
const CATEGORIES = [
  { name: 'Women',       icon: Venus,           href: '/products?search=Women'       },
  { name: 'Men',         icon: Mars,            href: '/products?search=Men'         },
  { name: 'Kids',        icon: Baby,            href: '/products?search=Kids'        },
  { name: 'Bags',        icon: ShoppingBag,     href: '/products?search=Bags'        },
  { name: 'Shoes',       icon: Footprints,      href: '/products?search=Shoes'       },
  { name: 'Accessories', icon: Gem,             href: '/products?search=Accessories' },
  { name: 'Outerwear',   icon: Layers,          href: '/products?search=Outerwear'   },
  { name: 'Formal',      icon: Briefcase,       href: '/products?search=Formal'      },
];

const STEPS = [
  { step: '01', title: 'List your item',      desc: 'Upload photos, set your price, and describe your preloved piece in minutes.' },
  { step: '02', title: 'Connect with buyers', desc: 'Chat securely, negotiate offers, and agree on a price that works for everyone.' },
  { step: '03', title: 'Complete the sale',   desc: 'Meet safely or arrange delivery. Your wardrobe finds its next home.' },
];

// ─── Floating icons config ────────────────────────────────────────────────────
// Fixed positions (%), sizes, parallax depth, animation timing, rotation
interface IconCfg {
  Icon: LucideIcon;
  x: string; y: string;
  size: number;
  depth: number;    // parallax multiplier (higher = moves more with mouse)
  delay: number;    // initial animation delay (s)
  dur: number;      // one cycle duration (s)
  rep: number;      // repeat delay between cycles (s)
  rot: number;      // base rotation (deg)
  tw: string;       // tailwind color class
}

const FLOATING: IconCfg[] = [
  { Icon: Sparkles,   x: '10%', y: '12%', size: 26, depth: 0.055, delay: 0.0, dur: 4.0, rep: 2.5, rot: -15, tw: 'text-tan/50'   },
  { Icon: Crown,      x: '78%', y: '8%',  size: 22, depth: 0.035, delay: 1.6, dur: 3.5, rep: 3.0, rot: 12,  tw: 'text-white/35' },
  { Icon: Shirt,      x: '5%',  y: '38%', size: 44, depth: 0.070, delay: 0.4, dur: 5.0, rep: 2.0, rot: -22, tw: 'text-white/25' },
  { Icon: Gem,        x: '86%', y: '30%', size: 34, depth: 0.045, delay: 2.8, dur: 4.2, rep: 1.8, rot: 18,  tw: 'text-tan/45'   },
  { Icon: Footprints, x: '24%', y: '45%', size: 30, depth: 0.060, delay: 1.0, dur: 3.8, rep: 2.8, rot: 8,   tw: 'text-white/30' },
  { Icon: ShoppingBag,x: '62%', y: '40%', size: 38, depth: 0.050, delay: 3.2, dur: 4.5, rep: 2.2, rot: -10, tw: 'text-white/25' },
  { Icon: Layers,     x: '14%', y: '65%', size: 32, depth: 0.030, delay: 2.0, dur: 3.6, rep: 3.5, rot: 20,  tw: 'text-tan/40'   },
  { Icon: Briefcase,  x: '80%', y: '60%', size: 28, depth: 0.065, delay: 0.7, dur: 4.0, rep: 1.5, rot: -16, tw: 'text-white/30' },
  { Icon: Heart,      x: '44%', y: '74%', size: 24, depth: 0.042, delay: 1.4, dur: 3.3, rep: 2.5, rot: 5,   tw: 'text-tan/55'   },
  { Icon: Star,       x: '70%', y: '78%', size: 20, depth: 0.078, delay: 3.8, dur: 3.0, rep: 2.0, rot: -12, tw: 'text-white/35' },
  { Icon: Tag,        x: '4%',  y: '80%', size: 20, depth: 0.052, delay: 4.4, dur: 2.8, rep: 3.0, rot: 28,  tw: 'text-white/25' },
  { Icon: Package,    x: '90%', y: '72%', size: 26, depth: 0.033, delay: 2.5, dur: 4.8, rep: 2.5, rot: -20, tw: 'text-tan/35'   },
];

// ─── FloatingIcon component ───────────────────────────────────────────────────
// Lives as its own component so it can call hooks (useSpring, useTransform)
function FloatingIcon({
  cfg,
  mouseX,
  mouseY,
}: {
  cfg: IconCfg;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}) {
  const { Icon, x, y, size, depth, delay, dur, rep, rot, tw } = cfg;

  // Each icon drifts at its own depth — creates layered parallax
  const driftX = useSpring(
    useTransform(mouseX, [-800, 800], [-depth * 120, depth * 120]),
    { stiffness: 55, damping: 22, mass: 1.2 }
  );
  const driftY = useSpring(
    useTransform(mouseY, [-500, 500], [-depth * 80, depth * 80]),
    { stiffness: 55, damping: 22, mass: 1.2 }
  );

  return (
    <motion.div
      aria-hidden
      className={`absolute pointer-events-none ${tw}`}
      style={{ left: x, top: y, x: driftX, y: driftY }}
      animate={{
        opacity: [0, 1, 1, 0],
        scale:   [0.4, 1, 1, 0.6],
        rotate:  [rot - 25, rot, rot + 12, rot - 8],
      }}
      transition={{
        duration:    dur,
        delay,
        repeat:      Infinity,
        repeatDelay: rep,
        ease:        'easeInOut',
        times:       [0, 0.2, 0.75, 1],
      }}
    >
      <Icon size={size} strokeWidth={1.3} />
    </motion.div>
  );
}

// ─── Headline word-reveal ─────────────────────────────────────────────────────
function HeroWord({ word, delay }: { word: string; delay: number }) {
  return (
    <span style={{ display: 'inline-block', overflow: 'hidden', lineHeight: 1.1, verticalAlign: 'bottom' }}>
      <motion.span
        initial={{ y: '110%', opacity: 0 }}
        animate={{ y: '0%',   opacity: 1 }}
        transition={{ duration: 0.75, ease: EASE, delay }}
        style={{ display: 'inline-block' }}
      >
        {word}
      </motion.span>
    </span>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function HomePage() {
  const heroRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  // Scroll-driven parallax for hero background blobs
  const { scrollY } = useScroll();
  const blob1Y = useTransform(scrollY, [0, 600], [0, -90]);
  const blob2Y = useTransform(scrollY, [0, 600], [0, -45]);
  const blob3Y = useTransform(scrollY, [0, 600], [0, -20]);
  const heroY  = useTransform(scrollY, [0, 600], [0,  70]);

  // Mouse position (relative to hero center)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function onMouseMove(e: React.MouseEvent<HTMLElement>) {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(e.clientX - rect.left - rect.width  / 2);
    mouseY.set(e.clientY - rect.top  - rect.height / 2);
  }
  function onMouseLeave() {
    // Smoothly return icons to center when mouse leaves
    mouseX.set(0);
    mouseY.set(0);
  }

  // ── Shared scroll-reveal helper ──────────────────────────────────────────
  const reveal = reduced ? {} : {
    initial:     { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0  },
    viewport:    { once: true, margin: '-80px' } as const,
    transition:  { duration: 0.65, ease: EASE },
  };

  // ── Category variants ────────────────────────────────────────────────────
  const catContainer = {
    hidden: {},
    show:   { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
  };
  const catItem = reduced ? { hidden: {}, show: {} } : {
    hidden: { opacity: 0, y: 32, scale: 0.94 },
    show:   { opacity: 1, y: 0,  scale: 1,    transition: { duration: 0.55, ease: EASE } },
  };
  const cardHover = { rest: { y: 0, scale: 1    }, hover: { y: -7, scale: 1.04 } };
  const iconHover = {
    rest:  { scale: 1,    backgroundColor: 'rgba(36,75,59,0.08)' },
    hover: { scale: 1.18, backgroundColor: 'rgba(36,75,59,0.16)' },
  };

  // ── Step variants ────────────────────────────────────────────────────────
  const stepsContainer = {
    hidden: {},
    show:   { transition: { staggerChildren: 0.18, delayChildren: 0.1 } },
  };
  const stepItem = reduced ? { hidden: {}, show: {} } : {
    hidden: { opacity: 0, y: 36 },
    show:   { opacity: 1, y: 0,  transition: { duration: 0.65, ease: EASE } },
  };

  // ── Hero line 1 words & delays ───────────────────────────────────────────
  const line1 = [
    { w: 'Wear', d: 0.15 },
    { w: 'it',   d: 0.26 },
    { w: 'again.', d: 0.37 },
  ];
  const line2 = [
    { w: 'Make', d: 0.52 },
    { w: 'it',   d: 0.63 },
    { w: 'yours.', d: 0.74 },
  ];

  return (
    <main>
      {/* ═══════════════════════════════════════════════════
          HERO
      ═══════════════════════════════════════════════════ */}
      <section
        ref={heroRef}
        className="relative bg-forest text-white overflow-hidden min-h-[580px] flex items-center justify-center cursor-default"
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
      >
        {/* ── Parallax depth blobs ── */}
        <motion.div aria-hidden style={{ y: blob1Y }}
          className="absolute -top-20 -right-20 w-[560px] h-[560px] rounded-full bg-tan/[0.11] blur-[90px] pointer-events-none" />
        <motion.div aria-hidden style={{ y: blob2Y }}
          className="absolute -bottom-28 -left-24 w-80 h-80 rounded-full bg-white/[0.06] blur-[70px] pointer-events-none" />
        <motion.div aria-hidden style={{ y: blob3Y }}
          className="absolute top-12 left-16 w-3 h-3 rounded-full bg-tan/40 pointer-events-none" />

        {/* ── Floating fashion icons (mouse-parallax) ── */}
        {!reduced && FLOATING.map((cfg, i) => (
          <FloatingIcon key={i} cfg={cfg} mouseX={mouseX} mouseY={mouseY} />
        ))}

        {/* ── Hero text content ── */}
        <motion.div
          style={{ y: heroY }}
          className="relative z-10 max-w-3xl mx-auto px-4 py-28 text-center select-none"
        >
          {/* Headline */}
          <h1 className="font-display font-bold leading-tight mb-0">
            {/* Line 1 */}
            <span className="block text-5xl md:text-6xl mb-1">
              {reduced
                ? 'Wear it again.'
                : line1.map(({ w, d }) => (
                    <span key={w} style={{ display: 'inline-block', marginRight: '0.28em' }}>
                      <HeroWord word={w} delay={d} />
                    </span>
                  ))}
            </span>

            {/* Line 2 — tan accent */}
            <span className="block text-tan text-5xl md:text-6xl">
              {reduced
                ? 'Make it yours.'
                : line2.map(({ w, d }) => (
                    <span key={w} style={{ display: 'inline-block', marginRight: '0.28em' }}>
                      <HeroWord word={w} delay={d} />
                    </span>
                  ))}
            </span>
          </h1>

          {/* Thin reveal line */}
          {!reduced && (
            <motion.div
              className="h-px bg-white/20 mx-auto my-8"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ delay: 1.1, duration: 0.9, ease: EASE }}
              style={{ transformOrigin: 'center', maxWidth: '180px' }}
            />
          )}

          {/* Subtext */}
          <motion.p
            initial={reduced ? undefined : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.25, duration: 0.65, ease: EASE }}
            className="text-white/70 text-lg mb-10 max-w-xl mx-auto mt-8"
          >
            Pakistan&apos;s premium peer-to-peer thrift marketplace. Buy and sell preloved fashion
            — sustainably, authentically, affordably.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            initial={reduced ? undefined : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.45, duration: 0.65, ease: EASE }}
            className="flex justify-center gap-4 flex-wrap"
          >
            <motion.div whileHover={reduced ? undefined : { scale: 1.05, y: -2 }} whileTap={reduced ? undefined : { scale: 0.97 }} transition={SPRING}>
              <Link href="/products" className="bg-tan text-charcoal px-8 py-3 rounded-xl font-medium text-sm hover:bg-tan/90 transition-colors inline-block shadow-lg shadow-black/20">
                Browse listings
              </Link>
            </motion.div>
            <motion.div whileHover={reduced ? undefined : { scale: 1.05, y: -2 }} whileTap={reduced ? undefined : { scale: 0.97 }} transition={SPRING}>
              <Link href="/account/listings/new" className="border border-white/40 text-white px-8 py-3 rounded-xl font-medium text-sm hover:bg-white/10 transition-colors inline-block backdrop-blur-sm">
                Start selling
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════════════════════════════════════════════════
          CATEGORIES
      ═══════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <motion.h2 {...reveal} className="font-display text-2xl font-semibold text-charcoal mb-8">
          Shop by category
        </motion.h2>

        <motion.div
          className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3"
          variants={catContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
        >
          {CATEGORIES.map(({ name, icon: Icon, href }) => (
            <motion.div key={name} variants={catItem} style={{ willChange: 'transform' }}>
              <motion.div
                variants={cardHover}
                initial="rest"
                whileHover={reduced ? undefined : 'hover'}
                whileTap={reduced ? undefined : { scale: 0.95 }}
                transition={SPRING}
                style={{ willChange: 'transform' }}
              >
                <Link
                  href={href}
                  className="flex flex-col items-center gap-3 bg-white rounded-2xl py-6 px-2 shadow-sm hover:shadow-lg transition-shadow duration-300 group block"
                >
                  <motion.div
                    variants={iconHover}
                    transition={SPRING}
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                  >
                    <Icon size={22} className="text-forest" strokeWidth={1.5} />
                  </motion.div>
                  <p className="text-xs font-medium text-charcoal/70 group-hover:text-forest transition-colors duration-200 text-center leading-tight">
                    {name}
                  </p>
                </Link>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ═══════════════════════════════════════════════════
          HOW IT WORKS
      ═══════════════════════════════════════════════════ */}
      <section className="bg-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h2 {...reveal} className="font-display text-2xl font-semibold text-charcoal mb-10">
            How RE:WORN works
          </motion.h2>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
            variants={stepsContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
          >
            {STEPS.map(({ step, title, desc }, i) => (
              <motion.div key={step} variants={stepItem} className="text-left">
                <motion.span
                  className="font-display text-5xl font-bold text-tan inline-block"
                  initial={reduced ? undefined : { opacity: 0, scale: 0.4, y: 8 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ type: 'spring', stiffness: 160, damping: 14, delay: 0.2 + i * 0.15 }}
                >
                  {step}
                </motion.span>

                {!reduced && (
                  <motion.div
                    className="h-px bg-tan/40 mb-3"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, ease: EASE, delay: 0.35 + i * 0.15 }}
                    style={{ transformOrigin: 'left', maxWidth: '48px' }}
                  />
                )}

                <h3 className="font-semibold text-charcoal mt-2 mb-2">{title}</h3>
                <p className="text-sm text-charcoal/60 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </main>
  );
}
