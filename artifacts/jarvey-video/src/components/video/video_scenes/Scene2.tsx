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
    { client: "Acme Corp", type: "M&A", risk: 2 },
    { client: "Stark Industries", type: "Litigation", risk: 0 },
    { client: "Wayne Enterprises", type: "IP Licensing", risk: 5 },
  ];

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center p-[5vw]"
      {...sceneTransitions.slideUp}
    >
      <div className="w-[80vw] h-[70vh] bg-[#1a1528] border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="h-16 border-b border-white/10 flex items-center px-8">
          <motion.h2 
            className="text-white text-xl font-medium"
            initial={{ opacity: 0, x: -20 }}
            animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
          >
            Active Matters
          </motion.h2>
        </div>
        <div className="p-8 flex-1 flex flex-col gap-4">
          {matters.map((matter, i) => (
            <motion.div 
              key={i}
              className="bg-white/5 border border-white/5 rounded-xl p-6 flex justify-between items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={phase >= 2 + i ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              <div>
                <h3 className="text-white font-medium text-lg">{matter.client}</h3>
                <p className="text-[var(--color-text-muted)] text-sm">{matter.type}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-zinc-400">Risk Flags</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${matter.risk > 0 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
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
