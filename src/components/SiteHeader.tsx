import { Download, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { CANDIDATE_INFO, FLOORS, type ChapterId } from '../data/riskChronicleData';

interface SiteHeaderProps {
  activeChapter: ChapterId;
  scrollProgress: number;
  isDark: boolean;
  isAudioMuted: boolean;
  onSelectFloor: (floorId: ChapterId) => void;
  onToggleTheme: () => void;
  onToggleAudio: () => void;
}

export function SiteHeader({
  activeChapter,
  scrollProgress,
  isDark,
  isAudioMuted,
  onSelectFloor,
  onToggleTheme,
  onToggleAudio,
}: SiteHeaderProps) {
  const activeDef = FLOORS.find((f) => f.id === activeChapter) || FLOORS[0];
  const accentColor = isDark ? activeDef.accentDark : activeDef.accentLight;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-0 z-40 h-[2.5px] bg-slate-900/10 dark:bg-white/5"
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

      <header className="fixed left-0 right-0 top-0 z-30 border-b border-slate-900/10 bg-[#f6f4ef]/88 px-3 py-2.5 backdrop-blur-md transition-colors duration-300 dark:border-slate-200/10 dark:bg-[#0b101b]/86 sm:px-6 sm:py-3 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 lg:gap-5">
          {/* Zone 1: Brand Name Only */}
          <button
            type="button"
            onClick={() => onSelectFloor('home')}
            className="font-display flex cursor-pointer items-center whitespace-nowrap shrink-0 text-base font-bold tracking-normal text-[#0f172a] transition-colors hover:text-[#0369a1] dark:text-[#f8fafc] dark:hover:text-[#38bdf8] sm:text-xl"
          >
            <span>{CANDIDATE_INFO.name}</span>
          </button>

          {/* Zone 2: Skyscraper Elevator Floor Navigation */}
          <nav
            aria-label="Skyscraper CV floors"
            className="no-scrollbar hidden min-w-0 flex-1 items-center gap-2.5 overflow-x-auto text-[11px] font-medium text-[#475569] dark:text-[#94a3b8] md:flex lg:justify-center lg:gap-3.5 xl:text-xs"
          >
            {FLOORS.map((floor) => {
              const isActive = floor.id === activeChapter;
              const col = isDark ? floor.accentDark : floor.accentLight;
              return (
                <button
                  key={floor.id}
                  type="button"
                  onClick={() => onSelectFloor(floor.id)}
                  aria-current={isActive ? 'step' : undefined}
                  className="group relative flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 py-0.5 transition-colors hover:text-[#0f172a] dark:hover:text-[#f8fafc]"
                  style={isActive ? { color: col, fontWeight: 600 } : undefined}
                >
                  <span
                    className={`font-mono-num inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border text-[9px] font-bold transition-all duration-300 ${
                      isActive
                        ? ''
                        : 'border-slate-900/20 bg-slate-900/5 text-[#475569] group-hover:border-slate-900/40 dark:border-slate-200/20 dark:bg-white/5 dark:text-[#94a3b8] dark:group-hover:border-slate-200/45 dark:group-hover:text-[#f8fafc]'
                    }`}
                    style={
                      isActive
                        ? {
                            color: isDark ? '#0b101b' : '#ffffff',
                            backgroundColor: col,
                            borderColor: col,
                            boxShadow: `0 0 10px ${col}b3`,
                          }
                        : undefined
                    }
                  >
                    {floor.buttonCode}
                  </span>
                  <span>{floor.navLabel}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Audio (left of Moon), Theme Toggle & PDF Download */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onToggleAudio}
              aria-pressed={!isAudioMuted}
              aria-label={isAudioMuted ? 'Enable elevator audio' : 'Mute elevator audio'}
              title={isAudioMuted ? 'Enable elevator audio' : 'Mute elevator audio'}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center shrink-0 rounded-lg border border-slate-900/15 bg-white/80 text-[#0f172a] transition-colors hover:border-[#0369a1] dark:border-slate-200/15 dark:bg-[#131b2e]/90 dark:text-[#e2e8f0] dark:hover:border-[#38bdf8]/65 dark:hover:text-[#f8fafc]"
            >
              {isAudioMuted ? (
                <VolumeX className="h-3.5 w-3.5 text-[#64748b] dark:text-[#94a3b8]" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-[#0369a1] dark:text-[#38bdf8]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={!isDark}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center shrink-0 rounded-lg border border-slate-900/15 bg-white/80 text-[#0f172a] transition-colors hover:border-[#0369a1] dark:border-slate-200/15 dark:bg-[#131b2e]/90 dark:text-[#e2e8f0] dark:hover:border-[#38bdf8]/65 dark:hover:text-[#f8fafc]"
            >
              {isDark ? (
                <Moon className="h-3.5 w-3.5 text-[#f5c451]" aria-hidden="true" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-[#b45309]" aria-hidden="true" />
              )}
            </button>

            <a
              href={CANDIDATE_INFO.cvPdfPath}
              download={CANDIDATE_INFO.cvPdfFilename}
              aria-label="Download Resume PDF"
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#0369a1] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#075985] dark:bg-[#38bdf8] dark:text-[#0b101b] dark:hover:bg-[#7dd3fc] sm:px-3.5"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Download CV PDF</span>
              <span className="sm:hidden">PDF</span>
            </a>
          </div>
        </div>
      </header>
    </>
  );
}
