import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Building2,
  Calendar,
  ChevronDown,
  ChevronUp,
  Download,
  Mail,
  MapPin,
  Phone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ElevatorAudioEngine } from './audio/ElevatorAudio';
import { ChapterRail } from './components/ChapterRail';
import { MarketTickerWidget } from './components/MarketTickerWidget';
import { SiteHeader } from './components/SiteHeader';
import { SkillsEducationSection } from './components/SkillsEducationSection';
import { StorySection } from './components/StorySection';
import {
  CANDIDATE_INFO,
  EY_DUTIES,
  EY_SECTORS,
  FLOORS,
  MONTEMILETTO_DUTIES,
  ZENITH_DUTIES,
  type ChapterId,
} from './data/riskChronicleData';
import { SkyscraperScene } from './three/SkyscraperScene';

export default function App() {
  const scrollContainerRef = useRef<HTMLElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Partial<Record<ChapterId, HTMLElement | null>>>({});
  const sceneRef = useRef<SkyscraperScene | null>(null);
  const audioRef = useRef<ElevatorAudioEngine | null>(null);
  const lastProgressRef = useRef(0);
  const idleAudioTimerRef = useRef<number | null>(null);
  const hasMountedFloorRef = useRef(false);
  const targetFloorIdxRef = useRef(0);
  const navLockUntilRef = useRef(0);

  const [isDark, setIsDark] = useState(true);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [activeChapter, setActiveChapter] = useState<ChapterId>('home');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [contextLost, setContextLost] = useState(false);

  const [focusProximity, setFocusProximity] = useState<Record<ChapterId, number>>({
    home: 1,
    formazione: 0.25,
    montemiletto: 0.25,
    ey: 0.25,
    profilo: 0.25,
    zenith: 0.25,
    contatti: 0.25,
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const navigateToFloor = useCallback((floorId: ChapterId) => {
    const idx = FLOORS.findIndex((f) => f.id === floorId);
    if (idx !== -1) {
      targetFloorIdxRef.current = idx;
      navLockUntilRef.current = performance.now() + 650;
    }
    setActiveChapter(floorId);
    const targetEl = sectionRefs.current[floorId];
    const container = scrollContainerRef.current;
    if (targetEl && container) {
      container.scrollTo({
        top: targetEl.offsetTop,
        behavior: 'smooth',
      });
    } else if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const stepFloor = useCallback(
    (delta: -1 | 1) => {
      const currentIdx = FLOORS.findIndex((f) => f.id === activeChapter);
      const baseIdx =
        performance.now() < navLockUntilRef.current
          ? targetFloorIdxRef.current
          : currentIdx >= 0
          ? currentIdx
          : 0;
      const nextIdx = Math.max(0, Math.min(FLOORS.length - 1, baseIdx + delta));
      if (nextIdx !== baseIdx || performance.now() >= navLockUntilRef.current) {
        navigateToFloor(FLOORS[nextIdx].id);
      }
    },
    [activeChapter, navigateToFloor]
  );

  // Exact ArrowUp / ArrowDown / PageUp / PageDown keyboard navigation between floors
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        stepFloor(1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        stepFloor(-1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        navigateToFloor(FLOORS[0].id);
      } else if (e.key === 'End') {
        e.preventDefault();
        navigateToFloor(FLOORS[FLOORS.length - 1].id);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [stepFloor, navigateToFloor]);

  // Mount Web Audio Elevator Engine
  useEffect(() => {
    const engine = new ElevatorAudioEngine();
    audioRef.current = engine;
    return () => {
      if (idleAudioTimerRef.current !== null) {
        window.clearTimeout(idleAudioTimerRef.current);
      }
      engine.dispose();
      audioRef.current = null;
    };
  }, []);

  const toggleAudio = useCallback(() => {
    setIsAudioMuted((prev) => {
      const next = !prev;
      audioRef.current?.setMuted(next);
      return next;
    });
  }, []);

  // Mount 3D Skyscraper Elevator Scene
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;
    const engine = new SkyscraperScene(mount, {
      onContextLost: (lost) => setContextLost(lost),
    });
    sceneRef.current = engine;
    return () => {
      engine.dispose();
      sceneRef.current = null;
    };
  }, []);

  const activeFloorDef = FLOORS.find((f) => f.id === activeChapter) || FLOORS[0];
  useEffect(() => {
    sceneRef.current?.updateState({
      activeChapter,
      stageSide: activeFloorDef.stageSide,
      scrollProgress,
      isDark,
    });
  }, [activeChapter, activeFloorDef.stageSide, scrollProgress, isDark]);

  // Trigger subtle mechanical floor arrival cue when arriving on a new floor
  useEffect(() => {
    if (!hasMountedFloorRef.current) {
      hasMountedFloorRef.current = true;
      return;
    }
    audioRef.current?.playFloorArrival(activeFloorDef.floorIndex);
  }, [activeChapter, activeFloorDef.floorIndex]);

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const scrollTop = container.scrollTop;
    const maxScroll = Math.max(1, container.scrollHeight - container.clientHeight);
    const nextProgress = Math.max(0, Math.min(1, scrollTop / maxScroll));
    setScrollProgress(nextProgress);

    const deltaProgress = nextProgress - lastProgressRef.current;
    lastProgressRef.current = nextProgress;
    audioRef.current?.updateAscentMotion(deltaProgress);

    if (idleAudioTimerRef.current !== null) {
      window.clearTimeout(idleAudioTimerRef.current);
    }
    idleAudioTimerRef.current = window.setTimeout(() => {
      audioRef.current?.updateAscentMotion(0);
    }, 150);

    const vh = Math.max(1, container.clientHeight);
    const centerY = scrollTop + vh / 2;
    let closestId: ChapterId = activeChapter;
    let bestDist = Infinity;
    const nextProx: Record<ChapterId, number> = {
      home: 0.25,
      formazione: 0.25,
      montemiletto: 0.25,
      ey: 0.25,
      profilo: 0.25,
      zenith: 0.25,
      contatti: 0.25,
    };

    for (const fl of FLOORS) {
      const el = sectionRefs.current[fl.id];
      if (!el) continue;
      const elCenter = el.offsetTop + el.offsetHeight / 2;
      const dist = Math.abs(elCenter - centerY);
      const normDist = Math.min(1, dist / (vh * 0.85));
      nextProx[fl.id] = 1 - normDist * 0.72;
      if (dist < bestDist) {
        bestDist = dist;
        closestId = fl.id;
      }
    }

    setFocusProximity(nextProx);
    if (performance.now() >= navLockUntilRef.current && closestId !== activeChapter) {
      const idx = FLOORS.findIndex((f) => f.id === closestId);
      if (idx !== -1) targetFloorIdxRef.current = idx;
      setActiveChapter(closestId);
    }
  }, [activeChapter]);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#dfe4ec] text-[#1e150c] transition-colors duration-300 dark:bg-[#090b10] dark:text-[#fbf2e3]">
      {/* Full-Viewport 3D Skyscraper Ascent */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-[#dfe4ec] transition-colors duration-300 dark:bg-[#090b10]">
        <div
          ref={canvasMountRef}
          className="h-full w-full"
          aria-label="Grattacielo 3D con ascesa piano per piano dall'atrio fino all'attico Zenith Global"
        />
      </div>

      {/* WebGL Context Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#f4e6cf] p-6 dark:bg-[#16100a]">
          <div className="max-w-md rounded-2xl border border-[#b3620f]/25 bg-[#fcf5e8] p-6 text-center shadow-xl dark:border-[#f2ba5c]/28 dark:bg-[#221910]">
            <h2 className="font-display text-2xl font-bold text-[#1e150c] dark:text-[#fbf2e3]">
              Contesto 3D sospeso
            </h2>
            <p className="mt-2 text-sm text-[#5e462a] dark:text-[#d7be9a]">
              Puoi consultare tutti i piani del percorso di {CANDIDATE_INFO.name} o scaricare il PDF.
            </p>
            <a
              href={CANDIDATE_INFO.cvPdfPath}
              download={CANDIDATE_INFO.cvPdfFilename}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0d5e57] px-4 py-2 text-xs font-semibold text-[#fbf2e3] transition-colors hover:bg-[#0a4a44] dark:bg-[#47cbbd] dark:text-[#111917] dark:hover:bg-[#6ae0d3]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Scarica CV PDF
            </a>
          </div>
        </div>
      )}

      {/* Fixed 3-Zone Top Header */}
      <SiteHeader
        activeChapter={activeChapter}
        scrollProgress={scrollProgress}
        isDark={isDark}
        onSelectFloor={navigateToFloor}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      {/* Right-Edge Elevator Floor Rail */}
      <ChapterRail
        activeChapter={activeChapter}
        isDark={isDark}
        onSelectFloor={navigateToFloor}
      />

      {/* Bottom-Left Controls: Audio + Exact Step Up/Down Elevator Controls */}
      <div className="fixed bottom-3 left-3 z-30 flex items-center gap-1.5 sm:bottom-5 sm:left-6">
        <button
          type="button"
          onClick={toggleAudio}
          aria-pressed={!isAudioMuted}
          aria-label={isAudioMuted ? 'Attiva suoni ascensore' : 'Disattiva suoni ascensore'}
          title={isAudioMuted ? 'Attiva suoni ascensore' : 'Disattiva suoni ascensore'}
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center shrink-0 rounded-lg border border-[#b3620f]/25 bg-[#fcf5e8]/95 text-[#1e150c] transition-colors hover:border-[#0d5e57] dark:border-[#f2ba5c]/28 dark:bg-[#16100a]/95 dark:text-[#f0dfc2] dark:hover:border-[#47cbbd]/65 dark:hover:text-[#fbf2e3] sm:h-10 sm:w-10"
        >
          {isAudioMuted ? (
            <VolumeX className="h-4 w-4 text-[#7a6040] dark:text-[#bba382]" aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4 text-[#0d5e57] dark:text-[#47cbbd]" aria-hidden="true" />
          )}
        </button>

        <div className="flex items-center overflow-hidden rounded-lg border border-[#b3620f]/25 bg-[#fcf5e8]/95 dark:border-[#f2ba5c]/28 dark:bg-[#16100a]/95">
          <button
            type="button"
            onClick={() => stepFloor(-1)}
            disabled={activeChapter === FLOORS[0].id}
            aria-label="Piano precedente"
            title="Piano precedente (Freccia Su)"
            className="inline-flex h-9 w-8 cursor-pointer items-center justify-center text-[#1e150c] transition-colors hover:bg-[#b3620f]/10 disabled:cursor-not-allowed disabled:opacity-35 dark:text-[#f0dfc2] dark:hover:bg-[#f2ba5c]/15 sm:h-10 sm:w-9"
          >
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="h-5 w-px bg-[#b3620f]/20 dark:bg-[#f2ba5c]/20" aria-hidden="true" />
          <button
            type="button"
            onClick={() => stepFloor(1)}
            disabled={activeChapter === FLOORS[FLOORS.length - 1].id}
            aria-label="Prossimo piano"
            title="Prossimo piano (Freccia Giù)"
            className="inline-flex h-9 w-8 cursor-pointer items-center justify-center text-[#1e150c] transition-colors hover:bg-[#b3620f]/10 disabled:cursor-not-allowed disabled:opacity-35 dark:text-[#f0dfc2] dark:hover:bg-[#f2ba5c]/15 sm:h-10 sm:w-9"
          >
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Bottom-Right Compact Market Widget */}
      <MarketTickerWidget isDark={isDark} />

      {/* Full-Viewport Snap Scroll Storyteller (PT -> P1 -> P2 -> P3 -> P4 -> P5 Zenith -> TR) */}
      <main
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="story-scroll-container relative z-10 h-[100dvh] w-full snap-y snap-proximity overflow-y-auto overflow-x-hidden scroll-smooth md:snap-mandatory"
      >
        {/* PIANO TERRA — ATRIO / INGRESSO */}
        <StorySection
          floor={FLOORS[0]}
          isDark={isDark}
          isActive={activeChapter === 'home'}
          focusProximity={focusProximity.home}
          showHeading={false}
          sectionRef={(el) => {
            sectionRefs.current.home = el;
          }}
        >
          <div className="space-y-6">
            <div className="flex items-center gap-3.5 sm:gap-5">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-[#0d5e57]/40 bg-[#e6d3b3] shadow-lg dark:border-[#47cbbd]/50 dark:bg-[#221910] sm:h-20 sm:w-20 md:h-24 md:w-24">
                <img
                  src={CANDIDATE_INFO.portraitUrl}
                  alt="Ritratto di Alessio Serino"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="min-w-0">
                <p className="font-mono-num text-[10px] font-semibold uppercase tracking-widest text-[#b3620f] dark:text-[#f2ba5c] sm:text-xs">
                  {FLOORS[0].floorLabel} · {CANDIDATE_INFO.location}
                </p>
                <h1 className="font-display mt-1 text-[clamp(1.85rem,5.2vw,3.5rem)] leading-[1.0] font-bold tracking-tight text-balance text-[#1e150c] dark:text-[#fbf2e3]">
                  {CANDIDATE_INFO.name}
                </h1>
                <p className="mt-1 text-xs font-medium text-[#0d5e57] dark:text-[#47cbbd] sm:mt-1.5 sm:text-sm md:text-base">
                  {CANDIDATE_INFO.headline}
                </p>
              </div>
            </div>

            <p className="max-w-lg text-sm leading-relaxed text-[#382716] dark:text-[#eddcc2] sm:text-base">
              {CANDIDATE_INFO.executiveThesis}
            </p>

            <dl className="grid grid-cols-1 divide-y divide-[#b3620f]/18 border-y border-[#b3620f]/22 dark:divide-[#f2ba5c]/16 dark:border-[#f2ba5c]/20 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {CANDIDATE_INFO.keyFacts.map((fact, idx) => (
                <div
                  key={fact.label}
                  className={`py-3 ${idx === 0 ? 'sm:pr-4' : idx === 1 ? 'sm:px-4' : 'sm:pl-4'}`}
                >
                  <dt className="font-mono-num text-[10px] uppercase tracking-wider text-[#664b2c] dark:text-[#d7be9a]">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 text-xs font-semibold text-[#1e150c] dark:text-[#fbf2e3]">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigateToFloor('formazione')}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#0d5e57] px-5 py-2.5 text-xs font-semibold text-[#fbf2e3] transition-colors hover:bg-[#0a4a44] dark:bg-[#47cbbd] dark:text-[#111917] dark:hover:bg-[#6ae0d3]"
              >
                <span>Entra nel Piano 01</span>
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <a
                href={CANDIDATE_INFO.cvPdfPath}
                download={CANDIDATE_INFO.cvPdfFilename}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#b3620f]/30 bg-[#fcf5e8]/95 px-4 py-2.5 text-xs font-medium text-[#1e150c] transition-colors hover:border-[#a6441e] hover:text-[#a6441e] dark:border-[#f2ba5c]/28 dark:bg-[#221910]/90 dark:text-[#fbf2e3] dark:hover:border-[#f2ba5c]/70 dark:hover:text-[#f2ba5c]"
              >
                <Download className="h-3.5 w-3.5 text-[#b3620f] dark:text-[#f2ba5c]" aria-hidden="true" />
                <span>Scarica CV PDF</span>
              </a>
            </div>
          </div>
        </StorySection>

        {/* PIANO 01 — FORMAZIONE E COMPETENZE (UNISA 110L) */}
        <StorySection
          floor={FLOORS[1]}
          isDark={isDark}
          isActive={activeChapter === 'formazione'}
          focusProximity={focusProximity.formazione}
          maxWidthClass="max-w-2xl lg:max-w-lg xl:max-w-2xl"
          sectionRef={(el) => {
            sectionRefs.current.formazione = el;
          }}
        >
          <SkillsEducationSection />
        </StorySection>

        {/* PIANO 02 — COMUNE DI MONTEMILETTO (04–05/2019) */}
        <StorySection
          floor={FLOORS[2]}
          isDark={isDark}
          isActive={activeChapter === 'montemiletto'}
          focusProximity={focusProximity.montemiletto}
          sectionRef={(el) => {
            sectionRefs.current.montemiletto = el;
          }}
        >
          <div className="space-y-4 border-t border-[#b3620f]/22 pt-4 dark:border-[#f2ba5c]/20">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#664b2c] dark:text-[#d7be9a]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#1e150c] dark:text-[#fbf2e3]">
                <Building2 className="h-3.5 w-3.5 text-[#a6441e] dark:text-[#eb8859]" aria-hidden="true" />
                Comune di Montemiletto
              </span>
              <span className="inline-flex items-center gap-1 font-mono-num">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                04/2019 – 05/2019
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Avellino
              </span>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#a6441e] dark:text-[#eb8859]">
                Attività svolte
              </div>
              <ul className="space-y-2.5">
                {MONTEMILETTO_DUTIES.map((duty) => (
                  <li
                    key={duty}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[#382716] dark:text-[#eddcc2]"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#a6441e] dark:bg-[#eb8859]" aria-hidden="true" />
                    <span>{duty}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </StorySection>

        {/* PIANO 03 — EY S.P.A. SENIOR AUDITOR & 6 SETTORI (11/2021 – 01/2024) */}
        <StorySection
          floor={FLOORS[3]}
          isDark={isDark}
          isActive={activeChapter === 'ey'}
          focusProximity={focusProximity.ey}
          maxWidthClass="max-w-2xl lg:max-w-lg xl:max-w-2xl"
          sectionRef={(el) => {
            sectionRefs.current.ey = el;
          }}
        >
          <div className="space-y-5 border-t border-[#0c5961]/22 pt-4 dark:border-[#4fd1c5]/20">
            <div>
              <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#0c5961] dark:text-[#4fd1c5]">
                Settori seguiti (6 comparti vigilati e imprese)
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {EY_SECTORS.map((sec) => (
                  <div
                    key={sec.code}
                    className="border-b border-[#b3620f]/16 pb-2 text-xs text-[#1e150c] dark:border-[#f2ba5c]/16 dark:text-[#fbf2e3]"
                  >
                    <span className="font-mono-num mr-2 text-[10px] font-bold text-[#0c5961] dark:text-[#4fd1c5]">
                      {sec.code}
                    </span>
                    <span className="font-medium">{sec.title}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#664b2c] dark:text-[#d7be9a]">
                Attività svolte
              </div>
              <ul className="grid grid-cols-1 gap-x-5 gap-y-2 sm:grid-cols-2">
                {EY_DUTIES.map((duty) => (
                  <li
                    key={duty}
                    className="flex items-start gap-2 text-xs leading-relaxed text-[#382716] dark:text-[#eddcc2] sm:text-[13px]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#0c5961] dark:bg-[#4fd1c5]" aria-hidden="true" />
                    <span>{duty}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </StorySection>

        {/* PIANO 04 — PROFILO PROFESSIONALE & METODO RISK-BASED */}
        <StorySection
          floor={FLOORS[4]}
          isDark={isDark}
          isActive={activeChapter === 'profilo'}
          focusProximity={focusProximity.profilo}
          sectionRef={(el) => {
            sectionRefs.current.profilo = el;
          }}
        >
          <div className="space-y-4 border-t border-[#bd6d12]/24 pt-4 text-sm leading-relaxed text-[#382716] dark:border-[#f5c264]/20 dark:text-[#eddcc2] sm:text-[15px]">
            {CANDIDATE_INFO.profileParagraphs.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
        </StorySection>

        {/* PIANO 05 (ATTICO — OGGI) — ZENITH GLOBAL S.P.A. */}
        <StorySection
          floor={FLOORS[5]}
          isDark={isDark}
          isActive={activeChapter === 'zenith'}
          focusProximity={focusProximity.zenith}
          maxWidthClass="max-w-2xl lg:max-w-xl xl:max-w-2xl"
          sectionRef={(el) => {
            sectionRefs.current.zenith = el;
          }}
        >
          <div className="space-y-4 border-t border-[#0d5e57]/24 pt-4 dark:border-[#47cbbd]/22">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#664b2c] dark:text-[#d7be9a]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#1e150c] dark:text-[#fbf2e3]">
                <Building2 className="h-3.5 w-3.5 text-[#0d5e57] dark:text-[#47cbbd]" aria-hidden="true" />
                Zenith Global S.p.A.
              </span>
              <span className="inline-flex items-center gap-1 font-mono-num text-[#b3620f] dark:text-[#f2ba5c]">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                01/2024 – ad oggi
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Roma
              </span>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#0d5e57] dark:text-[#47cbbd]">
                Attività svolte · Risk Management &amp; Governance
              </div>
              <ul className="grid grid-cols-1 gap-x-5 gap-y-2 sm:grid-cols-2">
                {ZENITH_DUTIES.map((duty) => (
                  <li
                    key={duty}
                    className="flex items-start gap-2 text-xs leading-relaxed text-[#382716] dark:text-[#eddcc2] sm:text-[13px]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#b3620f] dark:bg-[#f2ba5c]" aria-hidden="true" />
                    <span>{duty}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </StorySection>

        {/* TERRAZZA PANORAMICA — CONTATTI & CV PDF */}
        <StorySection
          floor={FLOORS[6]}
          isDark={isDark}
          isActive={activeChapter === 'contatti'}
          focusProximity={focusProximity.contatti}
          maxWidthClass="max-w-3xl"
          sectionRef={(el) => {
            sectionRefs.current.contatti = el;
          }}
        >
          <div className="space-y-5">
            <div className="grid grid-cols-1 divide-y divide-[#b3620f]/18 border-y border-[#b3620f]/22 dark:divide-[#f2ba5c]/16 dark:border-[#f2ba5c]/20 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <div className="flex items-center gap-3.5 py-3.5 sm:pr-6">
                <MapPin className="h-5 w-5 shrink-0 text-[#a6441e] dark:text-[#eb8859]" aria-hidden="true" />
                <div>
                  <div className="text-[11px] text-[#664b2c] dark:text-[#d7be9a]">Residenza</div>
                  <div className="text-sm font-medium text-[#1e150c] dark:text-[#fbf2e3]">
                    {CANDIDATE_INFO.location}
                  </div>
                </div>
              </div>

              <a
                href={CANDIDATE_INFO.phoneHref}
                className="flex items-center gap-3.5 py-3.5 transition-colors hover:text-[#0d5e57] dark:hover:text-[#47cbbd] sm:pl-6"
              >
                <Phone className="h-5 w-5 shrink-0 text-[#0d5e57] dark:text-[#47cbbd]" aria-hidden="true" />
                <div>
                  <div className="text-[11px] text-[#664b2c] dark:text-[#d7be9a]">Telefono</div>
                  <div className="font-mono-num text-sm font-medium text-[#1e150c] dark:text-[#fbf2e3]">
                    {CANDIDATE_INFO.phoneDisplay}
                  </div>
                </div>
              </a>
            </div>

            <div className="grid grid-cols-1 divide-y divide-[#b3620f]/18 border-b border-[#b3620f]/22 pb-1 dark:divide-[#f2ba5c]/16 dark:border-[#f2ba5c]/20 sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:pb-2">
              <a
                href={CANDIDATE_INFO.emailHref}
                className="flex items-center gap-3.5 py-3.5 transition-colors hover:text-[#0d5e57] dark:hover:text-[#47cbbd] sm:pr-6"
              >
                <Mail className="h-5 w-5 shrink-0 text-[#0d5e57] dark:text-[#47cbbd]" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[11px] text-[#664b2c] dark:text-[#d7be9a]">Email</div>
                  <div className="truncate text-sm font-medium text-[#1e150c] dark:text-[#fbf2e3]">
                    {CANDIDATE_INFO.email}
                  </div>
                </div>
              </a>

              <div className="flex items-center gap-3.5 py-3.5 sm:pl-6">
                <Calendar className="h-5 w-5 shrink-0 text-[#b3620f] dark:text-[#f2ba5c]" aria-hidden="true" />
                <div>
                  <div className="text-[11px] text-[#664b2c] dark:text-[#d7be9a]">Data di nascita</div>
                  <div className="font-mono-num text-sm font-medium text-[#1e150c] dark:text-[#fbf2e3]">
                    {CANDIDATE_INFO.birthDate}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <a
                href={CANDIDATE_INFO.cvPdfPath}
                download={CANDIDATE_INFO.cvPdfFilename}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#0d5e57] px-5 py-2.5 text-xs font-semibold text-[#fbf2e3] transition-colors hover:bg-[#0a4a44] dark:bg-[#47cbbd] dark:text-[#111917] dark:hover:bg-[#6ae0d3]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Scarica CV Completo (PDF)</span>
              </a>

              <button
                type="button"
                onClick={() => navigateToFloor('home')}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap text-xs font-medium text-[#1e150c] transition-colors hover:text-[#a6441e] dark:text-[#f2ba5c] dark:hover:text-[#fbf2e3]"
              >
                <span>Torna alla Hall Direzionale</span>
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <footer className="pt-3 text-left text-[11px] leading-relaxed text-[#664b2c] dark:text-[#a89275]">
              {CANDIDATE_INFO.gdprNotice}
            </footer>
          </div>
        </StorySection>
      </main>
    </div>
  );
}
