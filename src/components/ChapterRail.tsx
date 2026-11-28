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
      aria-label="Ascensore dei piani"
      className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 lg:flex"
    >
      {FLOORS.map((floor) => {
        const isActive = floor.id === activeChapter;
        const accent = isDark ? floor.accentDark : floor.accentLight;

        return (
          <button
            key={floor.id}
            type="button"
            onClick={() => onSelectFloor(floor.id)}
            aria-label={`Vai al piano ${floor.floorLabel}`}
            aria-current={isActive ? 'step' : undefined}
            className="group flex cursor-pointer items-center gap-3 py-0.5 text-right focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0d5e57] dark:focus-visible:outline-[#47cbbd]"
          >
            <span
              className={`whitespace-nowrap text-[11px] font-medium tracking-wide transition-colors duration-200 ${
                isActive
                  ? 'font-semibold drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]'
                  : 'text-[#3b2915] opacity-90 group-hover:text-[#1e150c] group-hover:opacity-100 dark:text-[#e5d5bc] dark:opacity-85 dark:drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] dark:group-hover:text-[#fbf2e3]'
              }`}
              style={isActive ? { color: accent } : undefined}
            >
              <span className="font-mono-num mr-1.5 opacity-80">{floor.floorNumber}</span>
              {floor.navLabel}
            </span>
            <motion.span
              animate={{
                width: isActive ? 28 : 12,
                backgroundColor: isActive
                  ? accent
                  : isDark
                  ? 'rgba(242, 186, 92, 0.34)'
                  : 'rgba(179, 98, 15, 0.34)',
                boxShadow:
                  isActive && isDark
                    ? `0 0 10px ${accent}d9, 0 0 18px ${accent}55`
                    : '0 0 0px rgba(0,0,0,0)',
              }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="block h-[2px]"
            />
          </button>
        );
      })}
    </nav>
  );
}
