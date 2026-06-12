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
        className="w-[62vw] bg-white border border-[var(--color-border)] rounded-2xl shadow-xl overflow-hidden"
        initial={{ y: 50, opacity: 0 }}
        animate={phase >= 1 ? { y: 0, opacity: 1 } : { y: 50, opacity: 0 }}
      >
        {/* Query row */}
        <div className="p-6 border-b border-[var(--color-border)] bg-[var(--color-lilac-50)] flex items-start gap-4">
          <div className="w-9 h-9 rounded-full bg-gradient-brand flex items-center justify-center text-white text-sm font-bold shrink-0 mt-0.5">J</div>
          <p className="text-[var(--color-text-primary)] text-lg leading-snug pt-1">
            "What is the standard limitation of liability in our vendor agreements?"
          </p>
        </div>

        {/* Answer row */}
        <motion.div 
          className="overflow-hidden"
          initial={{ opacity: 0, height: 0 }}
          animate={phase >= 2 ? { opacity: 1, height: 'auto' } : { opacity: 0, height: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <motion.div
            className="p-8"
            initial={{ opacity: 0, y: 10 }}
            animate={phase >= 3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          >
            <p className="text-[var(--color-text-secondary)] leading-relaxed mb-6 text-base">
              Based on the analysis of 142 vendor agreements in your playbook, the standard limitation of liability is capped at{' '}
              <strong className="text-[var(--color-text-primary)] bg-[var(--color-lilac-100)] px-2 py-0.5 rounded-md font-semibold">
                12 months of fees paid
              </strong>{' '}
              under the applicable SOW.
            </p>
            <div className="flex gap-2 flex-wrap">
              <span className="text-xs text-[var(--color-text-muted)] border border-[var(--color-border)] rounded-lg px-3 py-1.5 font-medium">
                Cited 12 sources
              </span>
              <span className="text-xs text-[var(--color-primary)] bg-[var(--color-lilac-100)] border border-[var(--color-border-strong)] rounded-lg px-3 py-1.5 font-semibold">
                MSA Template v2
              </span>
              <span className="text-xs text-[var(--color-text-muted)] border border-[var(--color-border)] rounded-lg px-3 py-1.5 font-medium">
                Delaware law
              </span>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
