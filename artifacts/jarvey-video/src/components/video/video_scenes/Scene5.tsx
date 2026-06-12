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
      <motion.div 
        className="absolute inset-0 flex items-center justify-center"
        initial={{ opacity: 1 }}
        animate={phase >= 3 ? { opacity: 0, scale: 0.9 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
      >
        <div className="w-[70vw] bg-[#1a1528] border border-white/10 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-2xl text-white font-medium mb-6">Project Apollo - M&A Due Diligence</h2>
          
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm text-zinc-400 mb-2">
                <span>Overall Progress</span>
                <span>85% Complete</span>
              </div>
              <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-gradient-brand"
                  initial={{ width: "0%" }}
                  animate={phase >= 2 ? { width: "85%" } : { width: "0%" }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {['Corporate', 'Material Contracts', 'IP & Technology'].map((category, i) => (
                <motion.div 
                  key={category}
                  className="bg-white/5 rounded-xl p-4 border border-white/5"
                  initial={{ opacity: 0, y: 20 }}
                  animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <h3 className="text-white text-sm font-medium mb-2">{category}</h3>
                  <div className="text-xs text-zinc-500">
                    {i === 2 ? 'In Progress' : 'Completed'}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center"
        initial={{ opacity: 0, scale: 1.1 }}
        animate={phase >= 3 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        style={{ pointerEvents: phase >= 3 ? 'auto' : 'none' }}
      >
        <LogoMark className="text-[3vw] mb-6" />
        <h2 className="text-[4vw] font-display text-white tracking-tight leading-none mb-4">Jarvey</h2>
        <p className="text-[1.5vw] text-[var(--color-primary)] font-medium">Your firm's legal work, elevated.</p>
      </motion.div>

    </motion.div>
  );
}
