import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions } from '@/lib/video';
import { LogoMark } from './Scene1';

export function Scene5() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1200),
      setTimeout(() => setPhase(3), 2500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center p-[5vw]"
      {...sceneTransitions.scaleFade}
    >
      {/* Due Diligence panel */}
      <motion.div 
        className="absolute inset-0 flex items-center justify-center"
        initial={{ opacity: 1 }}
        animate={phase >= 3 ? { opacity: 0, scale: 0.92 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
      >
        <div className="w-[70vw] bg-white border border-[var(--color-border)] rounded-2xl p-8 shadow-xl overflow-hidden">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-2 h-2 rounded-full bg-[var(--color-primary)]" />
            <h2 className="text-xl text-[var(--color-text-primary)] font-semibold tracking-tight">
              Project Apollo — M&A Due Diligence
            </h2>
          </div>
          
          <div className="space-y-6">
            {/* Progress bar */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-[var(--color-text-muted)] font-medium">Overall Progress</span>
                <span className="text-[var(--color-primary)] font-semibold">85% Complete</span>
              </div>
              <div className="w-full h-2 bg-[var(--color-lilac-100)] rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-gradient-brand rounded-full"
                  initial={{ width: "0%" }}
                  animate={phase >= 2 ? { width: "85%" } : { width: "0%" }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />
              </div>
            </div>

            {/* Category cards */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Corporate', status: 'Completed', color: 'emerald' },
                { label: 'Material Contracts', status: 'Completed', color: 'emerald' },
                { label: 'IP & Technology', status: 'In Progress', color: 'amber' },
              ].map((category, i) => (
                <motion.div 
                  key={category.label}
                  className="bg-[var(--color-lilac-50)] rounded-xl p-5 border border-[var(--color-border)]"
                  initial={{ opacity: 0, y: 20 }}
                  animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <h3 className="text-[var(--color-text-primary)] text-sm font-semibold mb-2">{category.label}</h3>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    category.color === 'emerald'
                      ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                      : 'bg-amber-50 text-amber-600 border border-amber-200'
                  }`}>
                    {category.status}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Outro brand card */}
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center"
        initial={{ opacity: 0, scale: 1.08 }}
        animate={phase >= 3 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.08 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        style={{ pointerEvents: phase >= 3 ? 'auto' : 'none' }}
      >
        <LogoMark className="text-[3vw] mb-6" />
        <h2 className="text-[4vw] font-display text-[var(--color-text-primary)] tracking-tight leading-none mb-4">
          Jarvey
        </h2>
        <p className="text-[1.5vw] text-[var(--color-primary)] font-semibold tracking-wide">
          Your firm's legal work, elevated.
        </p>
      </motion.div>
    </motion.div>
  );
}
