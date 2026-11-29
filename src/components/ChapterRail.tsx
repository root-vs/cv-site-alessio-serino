import { motion } from 'motion/react';
import { FLOORS, type ChapterId } from '../data/riskChronicleData';

interface ChapterRailProps {
  activeChapter: ChapterId;
  isDark: boolean;
  onSelectFloor: (floorId: ChapterId) => void;
}

export function ChapterRail({ activeChapter, isDark, onSelectFloor }: ChapterRailProps) {
  return (
    <nav
      aria-label="Elevator floor panel"
      className="fixed right-1.5 top-1/2 z-30 flex -translate-y-1/2 flex-col items-end gap-1.5 sm:right-4 sm:gap-2.5"
    >
      {FLOORS.map((floor) => {
        const isActive = floor.id === activeChapter;
        const accent = isDark ? floor.accentDark : floor.accentLight;

        return (
          <button
            key={floor.id}
            type="button"
            onClick={() => onSelectFloor(floor.id)}
            aria-label={`Floor ${floor.buttonCode}: ${floor.floorLabel}`}
            aria-current={isActive ? 'step' : undefined}
            className="group flex cursor-pointer items-center gap-2 py-0.5 text-right focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0369a1] dark:focus-visible:outline-[#38bdf8] sm:gap-2.5"
          >
            <span
              className={`hidden whitespace-nowrap text-[11px] font-medium tracking-wide transition-all duration-200 sm:inline xl:text-xs ${
                isActive
                  ? 'font-semibold drop-shadow-[0_1px_6px_rgba(11,16,27,0.9)]'
                  : 'text-[#334155] opacity-85 group-hover:text-[#0f172a] group-hover:opacity-100 dark:text-[#cbd5e1] dark:opacity-80 dark:drop-shadow-[0_1px_4px_rgba(11,16,27,0.95)] dark:group-hover:text-[#ffffff] dark:group-hover:opacity-100'
              }`}
              style={isActive ? { color: accent } : undefined}
            >
              {floor.navLabel}
            </span>

            {/* Physical illuminated elevator call button (00 -> 06) */}
            <motion.span
              animate={{
                scale: isActive ? 1.12 : 1,
                borderColor: isActive
                  ? accent
                  : isDark
                  ? 'rgba(203, 213, 225, 0.28)'
                  : 'rgba(15, 23, 42, 0.24)',
                backgroundColor: isActive
                  ? accent
                  : isDark
                  ? 'rgba(14, 21, 37, 0.82)'
                  : 'rgba(255, 255, 255, 0.85)',
                color: isActive
                  ? isDark
                    ? '#0b101b'
                    : '#ffffff'
                  : isDark
                  ? '#cbd5e1'
                  : '#334155',
                boxShadow: isActive
                  ? `0 0 14px ${accent}cc, 0 0 24px ${accent}55, inset 0 1px 2px rgba(255,255,255,0.45)`
                  : 'inset 0 1px 2px rgba(0,0,0,0.22)',
              }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="font-mono-num flex h-5 w-5 items-center justify-center rounded-full border text-[9px] font-bold tracking-tight sm:h-7 sm:w-7 sm:text-[11px]"
            >
              {floor.buttonCode}
            </motion.span>
          </button>
        );
      })}
    </nav>
  );
}
