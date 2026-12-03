import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CANDIDATE_INFO } from '../data/riskChronicleData';

interface IntroLoaderProps {
  isDark: boolean;
  onComplete: () => void;
  onUserInteract?: () => void;
}

export function IntroLoader({ isDark, onComplete, onUserInteract }: IntroLoaderProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const holdMs = reduced ? 260 : 1250;
    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, holdMs);

    return () => window.clearTimeout(hideTimer);
  }, []);

  const dismissNow = () => {
    onUserInteract?.();
    setVisible(false);
  };

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          role="dialog"
          aria-label="Loading Alessio Serino portfolio"
          onClick={dismissNow}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } }}
          className={`fixed inset-0 z-50 flex cursor-pointer select-none items-center justify-center overflow-hidden ${
            isDark ? 'bg-[#0b101b] text-[#f8fafc]' : 'bg-[#eef1f6] text-[#0f172a]'
          }`}
        >
          {/* Architectural vertical shaft framing hairlines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 w-full max-w-5xl -translate-x-1/2 border-x border-slate-900/8 dark:border-white/8"
          />

          <div className="relative z-10 flex flex-col items-center px-6 text-center">
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mb-4 h-[1.5px] w-12 origin-center bg-[#b45309] dark:bg-[#f5c451]"
            />

            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
            >
              {CANDIDATE_INFO.name}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24, duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2 text-[11px] font-medium tracking-wider text-[#475569] uppercase dark:text-[#94a3b8] sm:text-xs"
            >
              {CANDIDATE_INFO.headline}
            </motion.p>

            {/* Sleek precision loading rule */}
            <div className="mt-6 h-[2px] w-44 overflow-hidden rounded-full bg-slate-900/12 dark:bg-white/12 sm:w-52">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.08, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full origin-left bg-gradient-to-r from-[#b45309] to-[#0369a1] dark:from-[#f5c451] dark:to-[#38bdf8]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
