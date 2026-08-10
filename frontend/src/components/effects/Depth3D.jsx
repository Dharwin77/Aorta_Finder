import React, { useRef, useState } from 'react';
import {
  motion, useMotionValue, useTransform, useSpring, useMotionTemplate, useScroll
} from 'framer-motion';

/* ==========================================================================
   SITE-WIDE 3D DESIGN SYSTEM
   One shared module so every page reuses the same primitives instead of
   redefining them. Drop any of these into a new component as-is:

     <DepthCard variant="light|dark">   floating glass panel, mouse tilt + lift
     <Rise3D>                            scroll-triggered 3D "rise" reveal
     <FlipCard3D front={..} back={..}>   real CSS cube-face flip
     <Cube3DBadge />                     genuine rotating 6-face 3D cube
     <PerspectiveFloor />                receding 3D grid floor for hero scenes
     <ParallaxBlob />                    scroll-linked ambient depth blob
   ========================================================================== */

const VARIANTS = {
  light: {
    base: 'border border-white bg-gradient-to-b from-white to-slate-50',
    edge: 'via-blue-200',
    glare: 'rgba(255,255,255,0.65)',
  },
  dark: {
    base: 'border border-white/10 bg-gradient-to-b from-slate-900 to-slate-950',
    edge: 'via-blue-500/50',
    glare: 'rgba(96,165,250,0.25)',
  },
};

export function DepthCard({ children, className = '', tilt = 10, lift = 22, variant = 'light', style = {} }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const hover = useMotionValue(0);
  const v = VARIANTS[variant] || VARIANTS.light;

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [tilt, -tilt]), { stiffness: 220, damping: 18 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-tilt, tilt]), { stiffness: 220, damping: 18 });
  const z = useSpring(hover, { stiffness: 220, damping: 20 });
  const shadowX = useTransform(x, [-0.5, 0.5], [-tilt * 2.2, tilt * 2.2]);
  const shadowY = useTransform(y, [-0.5, 0.5], [-tilt * 2.2, tilt * 2.2]);
  const glareX = useTransform(x, [-0.5, 0.5], ['0%', '100%']);
  const glareY = useTransform(y, [-0.5, 0.5], ['0%', '100%']);
  const boxShadow = useMotionTemplate`${shadowX}px ${shadowY}px 44px -12px ${variant === 'dark' ? 'rgba(0,0,0,0.55)' : 'rgba(15,23,42,0.35)'}, 0 20px 40px -22px rgba(37,99,235,${variant === 'dark' ? '0.35' : '0.3'})`;
  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, ${v.glare}, transparent 60%)`;

  const onMove = (e) => {
    if (!tilt) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const onEnter = () => { if (tilt) hover.set(lift); };
  const onLeave = () => { x.set(0); y.set(0); hover.set(0); };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{
        rotateX: tilt ? rotateX : 0,
        rotateY: tilt ? rotateY : 0,
        z: tilt ? z : 0,
        boxShadow,
        transformStyle: 'preserve-3d',
        ...style,
      }}
      className={`relative will-change-transform rounded-2xl ${v.base} ${className}`}
    >
      {tilt > 0 && (
        <motion.div
          className="pointer-events-none absolute inset-0 z-20 rounded-2xl"
          style={{ background: glareBg, mixBlendMode: variant === 'dark' ? 'screen' : 'overlay' }}
        />
      )}
      <div className={`pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent ${v.edge} to-transparent`} />
      <div
        style={tilt ? { transform: 'translateZ(28px)' } : undefined}
        className="relative z-10 h-full flex flex-col min-h-0"
      >
        {children}
      </div>
    </motion.div>
  );
}

export function Rise3D({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, rotateX: 40, y: 70 }}
      whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformStyle: 'preserve-3d', transformPerspective: 1200 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function FlipCard3D({ front, back, className = '', height = 'h-48' }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div
      className={`${height} [perspective:1600px] ${className}`}
      onMouseEnter={() => setFlipped(true)}
      onMouseLeave={() => setFlipped(false)}
      onClick={() => setFlipped((f) => !f)}
    >
      <motion.div
        className="relative w-full h-full cursor-pointer"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}>
          {front}
        </div>
        <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
          {back}
        </div>
      </motion.div>
    </div>
  );
}

export function Cube3DBadge({ size = 68, icon: Icon, duration = 16 }) {
  const half = size / 2;
  const base = {
    position: 'absolute',
    inset: 0,
    width: size,
    height: size,
    border: '1px solid rgba(147,197,253,0.4)',
  };
  return (
    <div style={{ width: size, height: size, perspective: 900 }}>
      <motion.div
        style={{ width: size, height: size, position: 'relative', transformStyle: 'preserve-3d' }}
        animate={{ rotateX: [0, 360], rotateY: [0, 360] }}
        transition={{ duration, repeat: Infinity, ease: 'linear' }}
      >
        <div style={{ ...base, transform: `translateZ(${half}px)`, background: 'linear-gradient(135deg,#1e3a8a,#2563eb)' }} className="flex items-center justify-center">
          {Icon && <Icon className="w-1/2 h-1/2 text-blue-100" />}
        </div>
        <div style={{ ...base, transform: `rotateY(180deg) translateZ(${half}px)`, background: 'linear-gradient(135deg,#0f172a,#1e293b)' }} />
        <div style={{ ...base, transform: `rotateY(90deg) translateZ(${half}px)`, background: 'linear-gradient(135deg,#1d4ed8,#3b82f6)' }} />
        <div style={{ ...base, transform: `rotateY(-90deg) translateZ(${half}px)`, background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)' }} />
        <div style={{ ...base, transform: `rotateX(90deg) translateZ(${half}px)`, background: 'linear-gradient(135deg,#60a5fa,#2563eb)' }} />
        <div style={{ ...base, transform: `rotateX(-90deg) translateZ(${half}px)`, background: 'linear-gradient(135deg,#0f172a,#1e3a8a)' }} />
      </motion.div>
    </div>
  );
}

export function PerspectiveFloor({ className = '' }) {
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 bottom-0 h-48 opacity-50 ${className}`}
      style={{
        backgroundImage:
          'linear-gradient(rgba(96,165,250,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(96,165,250,0.4) 1px, transparent 1px)',
        backgroundSize: '44px 44px',
        transform: 'rotateX(63deg)',
        transformOrigin: 'bottom',
        maskImage: 'linear-gradient(to top, black, transparent)',
        WebkitMaskImage: 'linear-gradient(to top, black, transparent)',
      }}
    />
  );
}

export function ParallaxBlob({ speed = 0.15, className = '', style = {} }) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, (latest) => latest * speed);
  return (
    <motion.div
      style={{ y, ...style }}
      className={`pointer-events-none absolute rounded-full blur-3xl ${className}`}
    />
  );
}
