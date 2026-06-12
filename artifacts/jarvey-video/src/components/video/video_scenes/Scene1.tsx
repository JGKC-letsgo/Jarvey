import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions } from '@/lib/video';

export const LogoMark = ({ className = "" }: { className?: string }) => (
  <div className={`relative flex items-center justify-center bg-gradient-brand rounded-2xl shadow-lg ${className}`} style={{ width: '4em', height: '4em' }}>
    <svg viewBox="0 0 100 100" className="w-[60%] h-[60%] text-white" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M70 25v40c0 10-8 15-20 15s-20-5-20-15" />
      <circle cx="50" cy="20" r="5" fill="currentColor" stroke="none" />
    </svg>
  </div>
);

export function Scene1() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 200),
      setTimeout(() => setPhase(2), 1000),
      setTimeout(() => setPhase(3), 2000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center"
      {...sceneTransitions.fadeBlur}
    >
      <motion.div
        initial={{ scale: 0, opacity: 0, rotate: -20 }}
        animate={phase >= 1 ? { scale: 1, opacity: 1, rotate: 0 } : { scale: 0, opacity: 0, rotate: -20 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="mb-8"
      >
        <LogoMark className="text-[2vw]" />
      </motion.div>

      <div className="overflow-hidden">
        <motion.h1 
          className="text-[6vw] font-display text-[var(--color-text-primary)] tracking-tight leading-none mb-4"
          initial={{ y: "100%" }}
          animate={phase >= 2 ? { y: 0 } : { y: "100%" }}
          transition={{ type: "spring", stiffness: 200, damping: 25 }}
        >
          Jarvey
        </motion.h1>
      </div>

      <div className="overflow-hidden">
        <motion.p 
          className="text-[1.5vw] text-[var(--color-text-muted)] tracking-widest uppercase font-medium"
          initial={{ y: "100%", opacity: 0 }}
          animate={phase >= 3 ? { y: 0, opacity: 1 } : { y: "100%", opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          AI-Powered Legal Intelligence
        </motion.p>
      </div>
    </motion.div>
  );
}
