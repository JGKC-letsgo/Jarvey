import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions } from '@/lib/video';

export function Scene3() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 400),
      setTimeout(() => setPhase(2), 1000),
      setTimeout(() => setPhase(3), 1800),
      setTimeout(() => setPhase(4), 2600),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center p-[5vw] gap-[2vw]"
      {...sceneTransitions.slideLeft}
    >
      {/* Document View */}
      <motion.div 
        className="w-[45vw] h-[70vh] bg-white rounded-2xl p-8 shadow-lg border border-[var(--color-border)] relative overflow-hidden"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={phase >= 1 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
        transition={{ type: "spring" }}
      >
        <div className="w-1/2 h-5 bg-[var(--color-lilac-200)] rounded-full mb-8"></div>
        <div className="space-y-3">
          <div className="w-full h-2.5 bg-[var(--color-lilac-100)] rounded-full"></div>
          <div className="w-[90%] h-2.5 bg-[var(--color-lilac-100)] rounded-full"></div>
          <div className="w-[95%] h-2.5 bg-[var(--color-lilac-100)] rounded-full"></div>
          <div className="w-[80%] h-2.5 bg-[var(--color-lilac-100)] rounded-full"></div>
          
          <motion.div 
            className="w-full h-14 bg-red-50 border border-red-200 rounded-xl mt-6 relative flex items-center px-4 gap-2"
            initial={{ opacity: 0 }}
            animate={phase >= 3 ? { opacity: 1 } : { opacity: 0 }}
          >
            <div className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
            <span className="text-red-600 text-xs font-medium">Flagged: Non-standard indemnification</span>
            <motion.div 
              className="absolute inset-0 border-2 border-red-400 rounded-xl"
              initial={{ scale: 1.05, opacity: 0 }}
              animate={phase >= 3 ? { scale: 1, opacity: 1 } : { scale: 1.05, opacity: 0 }}
              transition={{ delay: 0.2 }}
            />
          </motion.div>

          <div className="w-[85%] h-2.5 bg-[var(--color-lilac-100)] rounded-full mt-4"></div>
          <div className="w-full h-2.5 bg-[var(--color-lilac-100)] rounded-full"></div>
          <div className="w-[75%] h-2.5 bg-[var(--color-lilac-100)] rounded-full"></div>
        </div>
      </motion.div>

      {/* Analysis Panel */}
      <motion.div 
        className="w-[30vw] h-[70vh] bg-white border border-[var(--color-border)] rounded-2xl shadow-lg flex flex-col overflow-hidden"
        initial={{ opacity: 0, x: 50 }}
        animate={phase >= 2 ? { opacity: 1, x: 0 } : { opacity: 0, x: 50 }}
      >
        <div className="p-6 border-b border-[var(--color-border)] bg-[var(--color-lilac-50)]">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[var(--color-primary)]" />
            <h2 className="text-[var(--color-text-primary)] font-semibold tracking-tight">AI Analysis</h2>
          </div>
        </div>
        <div className="p-6 flex-1 space-y-4 bg-[var(--color-lilac-50)]">
          <motion.div 
            className="bg-white border border-red-200 rounded-xl p-4 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={phase >= 3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-red-500"></div>
              <span className="text-red-600 font-semibold text-sm">Critical Risk</span>
            </div>
            <p className="text-[var(--color-text-secondary)] text-sm leading-relaxed">
              Non-standard indemnification clause found. Liability cap is unstated.
            </p>
          </motion.div>

          <motion.div 
            className="bg-white border border-amber-200 rounded-xl p-4 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={phase >= 4 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-amber-500"></div>
              <span className="text-amber-600 font-semibold text-sm">Warning</span>
            </div>
            <p className="text-[var(--color-text-secondary)] text-sm leading-relaxed">
              Governing law differs from standard playbook (Delaware vs New York).
            </p>
          </motion.div>

          <motion.div 
            className="bg-white border border-[var(--color-border-strong)] rounded-xl p-4 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={phase >= 4 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ delay: 0.15 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-[var(--color-primary)]"></div>
              <span className="text-[var(--color-primary)] font-semibold text-sm">Suggestion</span>
            </div>
            <p className="text-[var(--color-text-secondary)] text-sm leading-relaxed">
              Align with MSA Template v2 — add mutual indemnity cap clause.
            </p>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
