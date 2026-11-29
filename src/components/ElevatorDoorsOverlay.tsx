import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { FLOORS, type ChapterId } from '../data/riskChronicleData';

interface ElevatorDoorsOverlayProps {
  activeChapter: ChapterId;
  isDark: boolean;
}

export function ElevatorDoorsOverlay({ activeChapter, isDark }: ElevatorDoorsOverlayProps) {
  const [phase, setPhase] = useState<'open' | 'closing' | 'traveling' | 'opening'>('open');
  const firstMountRef = useRef(true);
  const closeTimerRef = useRef<number | null>(null);
  const travelTimerRef = useRef<number | null>(null);
  const openTimerRef = useRef<number | null>(null);

  const activeDef = FLOORS.find((f) => f.id === activeChapter) || FLOORS[0];
  const accent = isDark ? activeDef.accentDark : activeDef.accentLight;

  useEffect(() => {
    if (firstMountRef.current) {
      firstMountRef.current = false;
      return;
    }

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    if (travelTimerRef.current !== null) window.clearTimeout(travelTimerRef.current);
    if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);

    // Phase 1: Doors smoothly slide shut (380ms)
    setPhase('closing');
    closeTimerRef.current = window.setTimeout(() => {
      // Phase 2: Elevator cab travels vertically with doors shut (380ms)
      setPhase('traveling');
      travelTimerRef.current = window.setTimeout(() => {
        // Phase 3: Doors smoothly glide open on arrival (640ms)
        setPhase('opening');
        openTimerRef.current = window.setTimeout(() => {
          setPhase('open');
        }, 640);
      }, 380);
    }, 380);

    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
      if (travelTimerRef.current !== null) window.clearTimeout(travelTimerRef.current);
      if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
    };
  }, [activeChapter]);

  const isShut = phase === 'closing' || phase === 'traveling';
  const isVisible = phase !== 'open';

  const panelClass = isDark
    ? 'bg-gradient-to-r from-[#0b101b]/76 via-[#131b2e]/52 to-[#0b101b]/68 backdrop-blur-[4px]'
    : 'bg-gradient-to-r from-[#e2e8f0]/70 via-[#f6f4ef]/52 to-[#e2e8f0]/64 backdrop-blur-[4px]';

  const stileClass = isDark
    ? 'border-[#f5c451]/30 shadow-[0_0_28px_rgba(11,16,27,0.68)]'
    : 'border-[#0369a1]/28 shadow-[0_0_28px_rgba(15,23,42,0.18)]';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-20 flex overflow-hidden transition-opacity duration-200 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Left smoked architectural glass elevator door */}
      <motion.div
        initial={false}
        animate={{
          x: isShut ? '0%' : '-102%',
        }}
        transition={{
          duration: isShut ? 0.38 : 0.64,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={`relative h-full w-1/2 border-r ${panelClass} ${stileClass}`}
      >
        <div
          className={`absolute inset-y-0 right-1.5 w-[1.5px] ${
            isDark ? 'bg-[#38bdf8]/45' : 'bg-[#0369a1]/40'
          }`}
        />
      </motion.div>

      {/* Right smoked architectural glass elevator door */}
      <motion.div
        initial={false}
        animate={{
          x: isShut ? '0%' : '102%',
        }}
        transition={{
          duration: isShut ? 0.38 : 0.64,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={`relative h-full w-1/2 border-l ${panelClass} ${stileClass}`}
      >
        <div
          className={`absolute inset-y-0 left-1.5 w-[1.5px] ${
            isDark ? 'bg-[#38bdf8]/45' : 'bg-[#0369a1]/40'
          }`}
        />
      </motion.div>

      {/* Subtle illuminated floor badge while elevator cab is moving between floors */}
      <motion.div
        initial={false}
        animate={{
          opacity: phase === 'traveling' ? 1 : 0,
          scale: phase === 'traveling' ? 1 : 0.92,
        }}
        transition={{ duration: 0.18 }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <div
          className="font-mono-num flex h-12 w-12 items-center justify-center rounded-full border bg-[#0b101b]/75 text-sm font-bold text-white backdrop-blur-md"
          style={{
            borderColor: accent,
            color: accent,
            boxShadow: `0 0 24px ${accent}66`,
          }}
        >
          {activeDef.buttonCode}
        </div>
      </motion.div>
    </div>
  );
}
