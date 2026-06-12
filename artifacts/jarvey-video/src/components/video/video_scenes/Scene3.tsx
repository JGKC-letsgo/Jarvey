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
        className="w-[45vw] h-[70vh] bg-white rounded-2xl p-8 shadow-xl relative overflow-hidden"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={phase >= 1 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
        transition={{ type: "spring" }}
      >
        <div className="w-1/2 h-6 bg-zinc-200 rounded mb-8"></div>
        <div className="space-y-4">
          <div className="w-full h-3 bg-zinc-100 rounded"></div>
          <div className="w-[90%] h-3 bg-zinc-100 rounded"></div>
          <div className="w-[95%] h-3 bg-zinc-100 rounded"></div>
          
          <motion.div 
            className="w-full h-12 bg-red-50 border border-red-200 rounded mt-8 relative"
            initial={{ opacity: 0 }}
            animate={phase >= 3 ? { opacity: 1 } : { opacity: 0 }}
          >
            <motion.div 
              className="absolute inset-0 border-2 border-red-400 rounded"
              initial={{ scale: 1.05, opacity: 0 }}
              animate={phase >= 3 ? { scale: 1, opacity: 1 } : { scale: 1.05, opacity: 0 }}
              transition={{ delay: 0.2 }}
            />
          </motion.div>
          <div className="w-[85%] h-3 bg-zinc-100 rounded mt-4"></div>
          <div className="w-full h-3 bg-zinc-100 rounded"></div>
        </div>
      </motion.div>

      {/* Analysis Panel */}
      <motion.div 
        className="w-[30vw] h-[70vh] bg-[#1a1528] border border-white/10 rounded-2xl shadow-xl flex flex-col"
        initial={{ opacity: 0, x: 50 }}
        animate={phase >= 2 ? { opacity: 1, x: 0 } : { opacity: 0, x: 50 }}
      >
        <div className="p-6 border-b border-white/10">
          <h2 className="text-white font-medium">AI Analysis</h2>
        </div>
        <div className="p-6 flex-1 space-y-4">
          <motion.div 
            className="bg-red-500/10 border border-red-500/20 rounded-xl p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={phase >= 3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-red-500"></div>
              <span className="text-red-400 font-medium text-sm">Critical Risk</span>
            </div>
            <p className="text-white/80 text-sm">Non-standard indemnification clause found. Liability cap is unstated.</p>
          </motion.div>

          <motion.div 
            className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={phase >= 4 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-amber-500"></div>
              <span className="text-amber-400 font-medium text-sm">Warning</span>
            </div>
            <p className="text-white/80 text-sm">Governing law differs from standard playbook (Delaware vs New York).</p>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
