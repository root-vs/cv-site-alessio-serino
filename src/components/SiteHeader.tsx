import { Download, Moon, Sun } from 'lucide-react';
import { CANDIDATE_INFO, FLOORS, type ChapterId } from '../data/riskChronicleData';

interface SiteHeaderProps {
  activeChapter: ChapterId;
  scrollProgress: number;
  isDark: boolean;
  onSelectFloor: (floorId: ChapterId) => void;
  onToggleTheme: () => void;
}

export function SiteHeader({
  activeChapter,
  scrollProgress,
  isDark,
  onSelectFloor,
  onToggleTheme,
}: SiteHeaderProps) {
  const activeDef = FLOORS.find((f) => f.id === activeChapter) || FLOORS[0];
  const accentColor = isDark ? activeDef.accentDark : activeDef.accentLight;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-0 z-40 h-[2.5px] bg-zinc-950/10 dark:bg-white/5"
      >
        <div
          className="h-full origin-left transition-transform duration-150"
          style={{
            transform: `scaleX(${scrollProgress})`,
            backgroundColor: accentColor,
            boxShadow: isDark ? `0 0 12px ${accentColor}` : 'none',
          }}
        />
      </div>

      <header className="fixed left-0 right-0 top-0 z-30 border-b border-[#b3620f]/22 bg-[#f4e6cf]/94 px-3 py-2.5 transition-colors duration-300 dark:border-[#f2ba5c]/18 dark:bg-[#16100a]/94 sm:px-6 sm:py-3 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 lg:gap-5">
          {/* Zone 1: Brand + Current Floor Indicator */}
          <button
            type="button"
            onClick={() => onSelectFloor('home')}
            className="font-display flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 text-base font-bold tracking-normal text-[#1e150c] transition-colors hover:text-[#0d5e57] dark:text-[#fbf2e3] dark:hover:text-[#47cbbd] sm:gap-2.5 sm:text-xl"
          >
            <span>{CANDIDATE_INFO.name}</span>
            <span
              className="font-mono-num inline-flex border px-1.5 py-0.5 text-[10px] font-semibold"
              style={{ color: accentColor, borderColor: `${accentColor}55` }}
            >
              {activeDef.floorNumber}
            </span>
          </button>

          {/* Zone 2: Skyscraper Floor Navigation */}
          <nav
            aria-label="Piani del grattacielo CV"
            className="no-scrollbar hidden min-w-0 flex-1 items-center gap-3 overflow-x-auto text-[11px] font-medium text-[#5e462a] dark:text-[#d7be9a] md:flex lg:justify-center lg:gap-4 xl:text-xs"
          >
            {FLOORS.map((floor) => {
              const isActive = floor.id === activeChapter;
              const col = isDark ? floor.accentDark : floor.accentLight;
              return (
                <button
                  key={floor.id}
                  type="button"
                  onClick={() => onSelectFloor(floor.id)}
                  className="relative cursor-pointer whitespace-nowrap shrink-0 py-0.5 transition-colors hover:text-[#1e150c] dark:hover:text-[#fbf2e3]"
                  style={isActive ? { color: col, fontWeight: 600 } : undefined}
                >
                  {floor.navLabel}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1 left-0 right-0 h-[1.5px]"
                      style={{ backgroundColor: col }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme & PDF Download */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Passa a tema chiaro' : 'Passa a tema scuro'}
              aria-pressed={!isDark}
              title={isDark ? 'Passa a tema chiaro' : 'Passa a tema scuro'}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center shrink-0 rounded-lg border border-[#b3620f]/25 bg-[#fcf5e8] text-[#2c1f12] transition-colors hover:border-[#0d5e57] dark:border-[#f2ba5c]/22 dark:bg-[#221910] dark:text-[#f0dfc2] dark:hover:border-[#47cbbd]/65 dark:hover:text-[#fbf2e3]"
            >
              {isDark ? (
                <Moon className="h-3.5 w-3.5 text-[#f2ba5c]" aria-hidden="true" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-[#b3620f]" aria-hidden="true" />
              )}
            </button>

            <a
              href={CANDIDATE_INFO.cvPdfPath}
              download={CANDIDATE_INFO.cvPdfFilename}
              aria-label="Scarica CV in PDF"
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#0d5e57] px-2.5 py-1.5 text-xs font-semibold text-[#fbf2e3] transition-colors hover:bg-[#0a4a44] dark:bg-[#47cbbd] dark:text-[#111917] dark:hover:bg-[#6ae0d3] sm:px-3.5"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Scarica CV PDF</span>
              <span className="sm:hidden">PDF</span>
            </a>
          </div>
        </div>
      </header>
    </>
  );
}
