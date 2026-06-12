import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions } from '@/lib/video';

export function Scene2() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 800),
      setTimeout(() => setPhase(3), 1300),
      setTimeout(() => setPhase(4), 1800),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  const matters = [
    { client: "Acme Corp", type: "M&A Advisory", risk: 2 },
    { client: "Stark Industries", type: "Litigation Defense", risk: 0 },
    { client: "Wayne Enterprises", type: "IP Licensing", risk: 5 },
  ];

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center p-[5vw]"
      {...sceneTransitions.slideUp}
    >
      <div className="w-[80vw] h-[70vh] bg-white border border-[var(--color-border)] rounded-2xl shadow-xl flex flex-col overflow-hidden">
        <div className="h-16 border-b border-[var(--color-border)] flex items-center px-8 bg-[var(--color-lilac-50)]">
          <motion.div
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: -20 }}
            animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
          >
            <div className="w-2 h-2 rounded-full bg-[var(--color-primary)]" />
            <h2 className="text-[var(--color-text-primary)] text-xl font-semibold tracking-tight">
              Active Matters
            </h2>
          </motion.div>
        </div>
        <div className="p-8 flex-1 flex flex-col gap-4 bg-[var(--color-lilac-50)]">
          {matters.map((matter, i) => (
            <motion.div 
              key={i}
              className="bg-white border border-[var(--color-border)] rounded-xl p-6 flex justify-between items-center shadow-sm"
              initial={{ opacity: 0, y: 20 }}
              animate={phase >= 2 + i ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              <div>
                <h3 className="text-[var(--color-text-primary)] font-semibold text-lg">{matter.client}</h3>
                <p className="text-[var(--color-text-muted)] text-sm mt-0.5">{matter.type}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-[var(--color-text-muted)]">Risk Flags</span>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  matter.risk > 3
                    ? 'bg-red-50 text-red-600 border border-red-200'
                    : matter.risk > 0
                    ? 'bg-amber-50 text-amber-600 border border-amber-200'
                    : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                }`}>
                  {matter.risk}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
