import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions } from '@/lib/video';

export function Scene4() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1500),
      setTimeout(() => setPhase(3), 2500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center p-[5vw]"
      {...sceneTransitions.fadeBlur}
    >
      <motion.div 
        className="w-[60vw] bg-[#1a1528] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
        initial={{ y: 50, opacity: 0 }}
        animate={phase >= 1 ? { y: 0, opacity: 1 } : { y: 50, opacity: 0 }}
      >
        <div className="p-6 border-b border-white/10 flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center text-white text-xs font-bold">J</div>
          <div className="flex-1">
            <motion.p className="text-white text-lg">
              "What is the standard limitation of liability in our vendor agreements?"
            </motion.p>
          </div>
        </div>

        <motion.div 
          className="p-8 bg-black/20"
          initial={{ opacity: 0, height: 0 }}
          animate={phase >= 2 ? { opacity: 1, height: 'auto' } : { opacity: 0, height: 0 }}
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={phase >= 3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          >
            <p className="text-zinc-300 leading-relaxed mb-6">
              Based on the analysis of 142 vendor agreements in your playbook, the standard limitation of liability is capped at <strong className="text-white bg-white/10 px-1 rounded">12 months of fees paid</strong> under the applicable SOW.
            </p>
            <div className="flex gap-2">
              <span className="text-xs text-zinc-500 border border-zinc-700 rounded-md px-2 py-1">Cited 12 sources</span>
              <span className="text-xs text-[var(--color-primary)] bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/30 rounded-md px-2 py-1">MSA Template v2</span>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
