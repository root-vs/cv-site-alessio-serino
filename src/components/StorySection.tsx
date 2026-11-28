import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import type { FloorDefinition } from '../data/riskChronicleData';

interface StorySectionProps {
  floor: FloorDefinition;
  isDark: boolean;
  isActive: boolean;
  focusProximity: number;
  maxWidthClass?: string;
  sectionRef?: (el: HTMLElement | null) => void;
  showHeading?: boolean;
  children: ReactNode;
}

export function StorySection({
  floor,
  isDark,
  isActive,
  focusProximity,
  maxWidthClass = 'max-w-xl lg:max-w-lg xl:max-w-xl',
  sectionRef,
  showHeading = true,
  children,
}: StorySectionProps) {
  const accent = isDark ? floor.accentDark : floor.accentLight;
  const clampedProximity = Math.max(0.22, Math.min(1, focusProximity));
  const inFocus = isActive || clampedProximity > 0.82;
  const scale = inFocus ? 1 : 0.955 + clampedProximity * 0.025;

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
      className="pointer-events-none relative flex min-h-[100dvh] w-full snap-start items-center px-3.5 pt-16 pb-16 sm:px-8 sm:py-20 lg:px-14 lg:pr-28 xl:pr-32 md:snap-center"
    >
      <div
        className={`relative z-10 mx-auto flex w-full max-w-6xl ${alignWrapperClass}`}
        style={{
          opacity: inFocus ? 1 : Math.max(0.32, clampedProximity * 0.65),
          transform: `scale(${scale.toFixed(4)})`,
          filter: inFocus ? 'blur(0px)' : 'blur(3.5px)',
          transition:
            'opacity 320ms cubic-bezier(0.16, 1, 0.3, 1), transform 360ms cubic-bezier(0.16, 1, 0.3, 1), filter 320ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <motion.div
          className={`pointer-events-auto relative w-full max-h-[calc(100dvh-8.25rem)] overflow-y-auto no-scrollbar rounded-2xl border p-4 transition-all duration-300 sm:max-h-[calc(100dvh-9rem)] sm:p-6 md:p-7 lg:p-8 ${
            inFocus
              ? 'border-[#b3620f]/35 bg-[#f7ebd8]/88 shadow-[0_24px_64px_-14px_rgba(30,21,12,0.34)] backdrop-blur-md dark:border-[#f2ba5c]/30 dark:bg-[#120e09]/84 dark:shadow-[0_28px_72px_-14px_rgba(0,0,0,0.82)]'
              : 'border-[#b3620f]/15 bg-[#f7ebd8]/62 shadow-none backdrop-blur-xl dark:border-[#f2ba5c]/10 dark:bg-[#120e09]/56'
          } ${maxWidthClass}`}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.14 }}
          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Animated WOW top horizon accent bar when section snaps into focus */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={{
              scaleX: inFocus ? 1 : 0.12,
              opacity: inFocus ? 0.95 : 0.25,
            }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mb-4 h-[2px] w-16 origin-left rounded-full"
            style={{
              backgroundColor: accent,
              boxShadow: inFocus && isDark ? `0 0 14px ${accent}` : 'none',
            }}
          />

          {showHeading && (
            <header className="mb-4 sm:mb-5">
              <div
                className="font-mono-num mb-1.5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest sm:text-xs"
                style={{ color: accent }}
              >
                <span>{floor.floorLabel}</span>
              </div>
              <h2 className="font-display text-[clamp(1.65rem,3.4vw,2.75rem)] leading-[1.08] font-bold tracking-tight text-balance text-[#1e150c] dark:text-[#fbf2e3]">
                {floor.title}
              </h2>
              {floor.subtitle && (
                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#4f3a21] dark:text-[#decab0] sm:mt-2 sm:text-[15px]">
                  {floor.subtitle}
                </p>
              )}
            </header>
          )}
          {children}
        </motion.div>
      </div>
    </section>
  );
}
