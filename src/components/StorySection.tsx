import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronsDown } from 'lucide-react';
import type { FloorDefinition } from '../data/riskChronicleData';
import { FloorMiniDashboard } from './FloorMiniDashboard';

interface StorySectionProps {
  floor: FloorDefinition;
  isDark: boolean;
  isActive: boolean;
  isLastFloor?: boolean;
  focusProximity: number;
  maxWidthClass?: string;
  sectionRef?: (el: HTMLElement | null) => void;
  showHeading?: boolean;
  onNextFloor?: () => void;
  children: ReactNode;
}

export function StorySection({
  floor,
  isDark,
  isActive,
  isLastFloor = false,
  focusProximity,
  maxWidthClass = 'max-w-xl lg:max-w-lg xl:max-w-xl',
  sectionRef,
  showHeading = true,
  onNextFloor,
  children,
}: StorySectionProps) {
  const accent = isDark ? floor.accentDark : floor.accentLight;
  const clampedProximity = Math.max(0.22, Math.min(1, focusProximity));
  const inFocus = isActive || clampedProximity > 0.82;
  const scale = inFocus ? 1 : 0.96 + clampedProximity * 0.025;

  const cardRef = useRef<HTMLDivElement>(null);
  const [atEntryBottom, setAtEntryBottom] = useState(false);

  const checkScrollBottom = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    const fitsWithoutScroll = el.scrollHeight <= el.clientHeight + 8;
    const scrolledToBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 16;
    setAtEntryBottom(fitsWithoutScroll || scrolledToBottom);
  }, []);

  useEffect(() => {
    if (!isActive || isLastFloor) {
      setAtEntryBottom(false);
      return;
    }
    const timer = window.setTimeout(() => {
      checkScrollBottom();
    }, 420);
    window.addEventListener('resize', checkScrollBottom);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', checkScrollBottom);
    };
  }, [isActive, isLastFloor, checkScrollBottom]);

  const showScrollCue = isActive && !isLastFloor && atEntryBottom;

  const alignWrapperClass =
    floor.align === 'left'
      ? 'justify-center lg:justify-start'
      : floor.align === 'right'
      ? 'justify-center lg:justify-end'
      : 'justify-center';

  return (
    <section
      id={floor.id}
      ref={sectionRef}
      data-floor-id={floor.id}
      className="pointer-events-none relative flex min-h-[100dvh] w-full snap-start items-center px-3 pr-9 pt-14 pb-5 sm:px-6 sm:pr-40 sm:py-20 md:px-10 md:pr-44 lg:px-12 lg:pr-48 md:snap-center"
    >
      <div
        className={`relative z-10 mx-auto flex w-full max-w-6xl ${alignWrapperClass}`}
        style={{
          opacity: inFocus ? 1 : Math.max(0.32, clampedProximity * 0.65),
          transform: `scale(${scale.toFixed(4)})`,
          transition:
            'opacity 320ms cubic-bezier(0.16, 1, 0.3, 1), transform 360ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <motion.div
          ref={cardRef}
          data-floor-card="true"
          onScroll={checkScrollBottom}
          className={`pointer-events-auto relative w-full max-h-[calc(100dvh-5.25rem)] overflow-y-auto no-scrollbar rounded-2xl border p-3.5 transition-all duration-300 sm:max-h-[calc(100dvh-9rem)] sm:p-6 md:p-7 ${
            inFocus
              ? 'border-slate-900/15 bg-[#f6f4ef]/88 shadow-[0_20px_50px_-14px_rgba(15,23,42,0.24)] backdrop-blur-md dark:border-white/15 dark:bg-[#0b101b]/80 dark:shadow-[0_24px_60px_-14px_rgba(0,0,0,0.78)]'
              : 'border-slate-900/10 bg-[#f6f4ef]/64 backdrop-blur-sm dark:border-white/10 dark:bg-[#0b101b]/58'
          } ${maxWidthClass}`}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.14 }}
          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
        >
          {showHeading && (
            <header className="mb-2.5 sm:mb-5">
              <div
                className="font-mono-num mb-1 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-widest sm:mb-1.5 sm:text-xs"
                style={{ color: accent }}
              >
                <span
                  className="inline-block h-[1.5px] w-3.5 rounded-full sm:w-4"
                  style={{ backgroundColor: accent }}
                  aria-hidden="true"
                />
                <span>{floor.floorLabel}</span>
              </div>
              <h2 className="font-display text-[clamp(1.35rem,3.4vw,2.75rem)] leading-[1.08] font-bold tracking-tight text-balance text-[#0f172a] dark:text-[#ffffff]">
                {floor.title}
              </h2>
              {floor.subtitle && (
                <p className="mt-1 max-w-2xl text-[11.5px] leading-snug text-[#334155] dark:text-[#e2e8f0] sm:mt-2 sm:text-[15px] sm:leading-relaxed">
                  {floor.subtitle}
                </p>
              )}
            </header>
          )}
          {children}

          <FloorMiniDashboard floorId={floor.id} accentHex={accent} isDark={isDark} />

          <AnimatePresence>
            {showScrollCue && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 flex justify-center border-t border-slate-900/10 pt-3 dark:border-white/10"
              >
                <button
                  type="button"
                  onClick={onNextFloor}
                  className="group inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-1 text-[11px] font-medium tracking-wide text-[#475569] transition-colors hover:text-[#0f172a] dark:text-[#cbd5e1] dark:hover:text-[#ffffff]"
                >
                  <motion.span
                    animate={{ y: [0, 3.5, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                    className="inline-flex"
                    style={{ color: accent }}
                  >
                    <ChevronsDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </motion.span>
                  <span>Scroll to next floor</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
