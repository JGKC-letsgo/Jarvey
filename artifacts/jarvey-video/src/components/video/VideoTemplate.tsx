import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { useVideoPlayer } from '@/lib/video';
import { Scene1 } from './video_scenes/Scene1';
import { Scene2 } from './video_scenes/Scene2';
import { Scene3 } from './video_scenes/Scene3';
import { Scene4 } from './video_scenes/Scene4';
import { Scene5 } from './video_scenes/Scene5';

export const SCENE_DURATIONS = {
  intro: 4000,
  matters: 5000,
  analysis: 5000,
  research: 5000,
  outro: 4500,
};

const SCENE_COMPONENTS: Record<string, React.ComponentType> = {
  intro: Scene1,
  matters: Scene2,
  analysis: Scene3,
  research: Scene4,
  outro: Scene5,
};

const SCENE_START_SEC: Record<string, number> = (() => {
  const out: Record<string, number> = {};
  let cumulativeMs = 0;
  for (const [key, ms] of Object.entries(SCENE_DURATIONS)) {
    out[key] = cumulativeMs / 1000;
    cumulativeMs += ms;
  }
  return out;
})();

const AUDIO_SEEK_EPSILON_SEC = 0.18;

export default function VideoTemplate({
  durations = SCENE_DURATIONS,
  loop = true,
  muted = false,
  onSceneChange,
}: {
  durations?: Record<string, number>;
  loop?: boolean;
  muted?: boolean;
  onSceneChange?: (sceneKey: string) => void;
} = {}) {
  const { currentScene, currentSceneKey } = useVideoPlayer({ durations, loop });
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    onSceneChange?.(currentSceneKey);
  }, [currentSceneKey, onSceneChange]);

  const baseSceneKey = currentSceneKey.replace(/_r[12]$/, '') as keyof typeof SCENE_DURATIONS;
  const sceneIndex = Object.keys(SCENE_DURATIONS).indexOf(baseSceneKey);
  const SceneComponent = SCENE_COMPONENTS[baseSceneKey];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.45;
    const targetTime = SCENE_START_SEC[baseSceneKey] ?? 0;
    if (Math.abs(audio.currentTime - targetTime) > AUDIO_SEEK_EPSILON_SEC) {
      audio.currentTime = targetTime;
    }
    audio.play().catch(() => {});
  }, [currentSceneKey, baseSceneKey, muted]);

  return (
    <>
      <div className="relative w-full h-screen overflow-hidden bg-[var(--color-bg-dark)] font-sans">
        {/* Persistent background layers */}
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            className="absolute rounded-full opacity-30 blur-[100px]"
            style={{ background: 'radial-gradient(circle, var(--color-secondary), transparent)' }}
            animate={{
              x: ['-20vw', '40vw', '-10vw', '60vw', '-20vw'][sceneIndex] ?? '0vw',
              y: ['-10vh', '50vh', '80vh', '20vh', '-10vh'][sceneIndex] ?? '0vh',
              scale: [1, 1.5, 0.8, 1.2, 1][sceneIndex] ?? 1,
              width: '60vw',
              height: '60vw',
            }}
            transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.div
            className="absolute rounded-full opacity-20 blur-[120px]"
            style={{ background: 'radial-gradient(circle, var(--color-primary), transparent)' }}
            animate={{
              x: ['60vw', '-10vw', '70vw', '-20vw', '60vw'][sceneIndex] ?? '0vw',
              y: ['60vh', '-10vh', '20vh', '70vh', '60vh'][sceneIndex] ?? '0vh',
              scale: [1.2, 0.8, 1.5, 0.9, 1.2][sceneIndex] ?? 1,
              width: '50vw',
              height: '50vw',
            }}
            transition={{ duration: 2.5, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>

        <AnimatePresence mode="popLayout">
          {SceneComponent && <SceneComponent key={currentSceneKey} />}
        </AnimatePresence>
      </div>
      <audio
        ref={audioRef}
        src={`${import.meta.env.BASE_URL}audio/bg_music.mp3`}
        preload="auto"
        autoPlay
        muted={muted}
      />
    </>
  );
}
