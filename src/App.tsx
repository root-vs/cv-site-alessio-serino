import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Building2,
  Calendar,
  Download,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { ElevatorAudioEngine } from './audio/ElevatorAudio';
import { ChapterRail } from './components/ChapterRail';
import { ElevatorDoorsOverlay } from './components/ElevatorDoorsOverlay';
import { MarketTickerWidget } from './components/MarketTickerWidget';
import { SiteHeader } from './components/SiteHeader';
import { SkillsEducationSection } from './components/SkillsEducationSection';
import { StorySection } from './components/StorySection';
import { triggerHaptic } from './utils/haptics';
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
      navLockUntilRef.current = performance.now() + 1050;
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
      if (nextIdx !== baseIdx) {
        triggerHaptic([10, 22, 12]);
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
    try {
      const engine = new SkyscraperScene(mount, {
        onContextLost: (lost) => setContextLost(lost),
      });
      sceneRef.current = engine;
      return () => {
        engine.dispose();
        sceneRef.current = null;
      };
    } catch {
      setContextLost(true);
    }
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

  // Trigger subtle mechanical floor arrival cue & tactile haptic feedback when reaching a new floor
  useEffect(() => {
    if (!hasMountedFloorRef.current) {
      hasMountedFloorRef.current = true;
      return;
    }
    audioRef.current?.playFloorArrival(activeFloorDef.floorIndex);
    triggerHaptic(14);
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
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#eef1f6] text-[#0f172a] transition-colors duration-300 dark:bg-[#0b101b] dark:text-[#f8fafc]">
      {/* Full-Viewport 3D Skyscraper Ascent */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-[#eef1f6] transition-colors duration-300 dark:bg-[#0b101b]">
        <div
          ref={canvasMountRef}
          className="h-full w-full"
          aria-label="Interactive 3D skyscraper ascending floor by floor from the lobby to the executive rooftop"
        />
      </div>

      {/* WebGL Context Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#f6f4ef] p-6 dark:bg-[#0b101b]">
          <div className="max-w-md rounded-2xl border border-slate-900/15 bg-white p-6 text-center shadow-xl dark:border-slate-200/15 dark:bg-[#131b2e]">
            <h2 className="font-display text-2xl font-bold text-[#0f172a] dark:text-[#f8fafc]">
              3D Context Paused
            </h2>
            <p className="mt-2 text-sm text-[#475569] dark:text-[#cbd5e1]">
              You can review every floor of {CANDIDATE_INFO.name}’s career journey or download the PDF resume.
            </p>
            <a
              href={CANDIDATE_INFO.cvPdfPath}
              download={CANDIDATE_INFO.cvPdfFilename}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0369a1] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#075985] dark:bg-[#38bdf8] dark:text-[#0b101b] dark:hover:bg-[#7dd3fc]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download CV PDF
            </a>
          </div>
        </div>
      )}

      {/* Fixed 3-Zone Top Header */}
      <SiteHeader
        activeChapter={activeChapter}
        scrollProgress={scrollProgress}
        isDark={isDark}
        isAudioMuted={isAudioMuted}
        onSelectFloor={navigateToFloor}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onToggleAudio={toggleAudio}
      />

      {/* Far-Right-Edge Illuminated Elevator Button Rail */}
      <ChapterRail
        activeChapter={activeChapter}
        isDark={isDark}
        onSelectFloor={navigateToFloor}
      />

      {/* Semi-transparent Elevator Doors Transition Overlay */}
      <ElevatorDoorsOverlay activeChapter={activeChapter} isDark={isDark} />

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
          onNextFloor={() => navigateToFloor(FLOORS[1].id)}
          sectionRef={(el) => {
            sectionRefs.current.home = el;
          }}
        >
          <div className="space-y-5 sm:space-y-6">
            <div className="flex items-center gap-3.5 sm:gap-5">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-[#0369a1]/45 bg-slate-200 shadow-lg dark:border-[#38bdf8]/60 dark:bg-[#131b2e] sm:h-20 sm:w-20 md:h-24 md:w-24">
                <img
                  src={CANDIDATE_INFO.portraitUrl}
                  alt="Portrait of Alessio Serino"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="min-w-0">
                <p className="font-mono-num text-[10px] font-semibold uppercase tracking-widest text-[#b45309] dark:text-[#f5c451] sm:text-xs">
                  {FLOORS[0].floorLabel} · {CANDIDATE_INFO.location}
                </p>
                <h1 className="font-display mt-1 text-[clamp(1.75rem,5vw,3.45rem)] leading-[1.02] font-bold tracking-tight text-balance text-[#0f172a] dark:text-[#ffffff]">
                  {CANDIDATE_INFO.name}
                </h1>
                <p className="mt-1 text-xs font-semibold text-[#0369a1] dark:text-[#38bdf8] sm:mt-1.5 sm:text-sm md:text-base">
                  {CANDIDATE_INFO.headline}
                </p>
              </div>
            </div>

            <p className="max-w-lg text-xs leading-relaxed text-[#0f172a] dark:text-[#f1f5f9] sm:text-sm md:text-base">
              {CANDIDATE_INFO.executiveThesis}
            </p>

            <dl className="grid grid-cols-1 divide-y divide-slate-900/14 border-y border-slate-900/18 dark:divide-slate-200/14 dark:border-slate-200/18 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {CANDIDATE_INFO.keyFacts.map((fact, idx) => (
                <div
                  key={fact.label}
                  className={`py-2.5 sm:py-3 ${idx === 0 ? 'sm:pr-4' : idx === 1 ? 'sm:px-4' : 'sm:pl-4'}`}
                >
                  <dt className="font-mono-num text-[10px] uppercase tracking-wider text-[#334155] dark:text-[#cbd5e1]">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 text-xs font-semibold text-[#0f172a] dark:text-[#ffffff]">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigateToFloor('formazione')}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#0369a1] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#075985] dark:bg-[#38bdf8] dark:text-[#0b101b] dark:hover:bg-[#7dd3fc] sm:px-5"
              >
                <span>Ascend to Floor 01</span>
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <a
                href={CANDIDATE_INFO.cvPdfPath}
                download={CANDIDATE_INFO.cvPdfFilename}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-slate-900/20 bg-white/85 px-4 py-2.5 text-xs font-semibold text-[#0f172a] backdrop-blur-sm transition-colors hover:border-[#b45309] hover:text-[#b45309] dark:border-[#f5c451]/40 dark:bg-[#131b2e]/90 dark:text-[#f8fafc] dark:hover:border-[#f5c451] dark:hover:text-[#f5c451]"
              >
                <Download className="h-3.5 w-3.5 text-[#b45309] dark:text-[#f5c451]" aria-hidden="true" />
                <span>Download CV PDF</span>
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
          onNextFloor={() => navigateToFloor(FLOORS[2].id)}
          sectionRef={(el) => {
            sectionRefs.current.formazione = el;
          }}
        >
          <SkillsEducationSection />
        </StorySection>

        {/* PIANO 02 — TIROCINIO (04–05/2019) */}
        <StorySection
          floor={FLOORS[2]}
          isDark={isDark}
          isActive={activeChapter === 'montemiletto'}
          focusProximity={focusProximity.montemiletto}
          onNextFloor={() => navigateToFloor(FLOORS[3].id)}
          sectionRef={(el) => {
            sectionRefs.current.montemiletto = el;
          }}
        >
          <div className="space-y-4 border-t border-slate-900/18 pt-4 dark:border-slate-200/18">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#334155] dark:text-[#cbd5e1]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0f172a] dark:text-[#ffffff]">
                <Building2 className="h-3.5 w-3.5 text-[#c2410c] dark:text-[#fb923c]" aria-hidden="true" />
                Internship · Accounting &amp; Administration
              </span>
              <span className="inline-flex items-center gap-1 font-mono-num">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                04/2019 – 05/2019
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Avellino, Italy
              </span>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#c2410c] dark:text-[#fb923c]">
                Key Responsibilities
              </div>
              <ul className="space-y-2.5">
                {MONTEMILETTO_DUTIES.map((duty) => (
                  <li
                    key={duty}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[#0f172a] dark:text-[#f1f5f9]"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c2410c] dark:bg-[#fb923c]" aria-hidden="true" />
                    <span>{duty}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </StorySection>

        {/* FLOOR 03 — EY S.P.A. SENIOR AUDITOR & 6 SECTORS (11/2021 – 01/2024) */}
        <StorySection
          floor={FLOORS[3]}
          isDark={isDark}
          isActive={activeChapter === 'ey'}
          focusProximity={focusProximity.ey}
          maxWidthClass="max-w-2xl lg:max-w-lg xl:max-w-2xl"
          onNextFloor={() => navigateToFloor(FLOORS[4].id)}
          sectionRef={(el) => {
            sectionRefs.current.ey = el;
          }}
        >
          <div className="space-y-5 border-t border-[#0284c7]/28 pt-4 dark:border-[#38bdf8]/26">
            <div>
              <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#0284c7] dark:text-[#38bdf8]">
                Sectors Audited (6 regulated &amp; corporate segments)
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {EY_SECTORS.map((sec) => (
                  <div
                    key={sec.code}
                    className="border-b border-slate-900/14 pb-2 text-xs text-[#0f172a] dark:border-slate-200/14 dark:text-[#ffffff]"
                  >
                    <span className="font-mono-num mr-2 text-[10px] font-bold text-[#b45309] dark:text-[#f5c451]">
                      {sec.code}
                    </span>
                    <span className="font-medium">{sec.title}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#334155] dark:text-[#cbd5e1]">
                Core Responsibilities
              </div>
              <ul className="grid grid-cols-1 gap-x-5 gap-y-2 sm:grid-cols-2">
                {EY_DUTIES.map((duty) => (
                  <li
                    key={duty}
                    className="flex items-start gap-2 text-xs leading-relaxed text-[#0f172a] dark:text-[#f1f5f9] sm:text-[13px]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0284c7] dark:bg-[#38bdf8]" aria-hidden="true" />
                    <span>{duty}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </StorySection>

        {/* FLOOR 04 — EXECUTIVE PROFILE & RISK-BASED METHODOLOGY */}
        <StorySection
          floor={FLOORS[4]}
          isDark={isDark}
          isActive={activeChapter === 'profilo'}
          focusProximity={focusProximity.profilo}
          onNextFloor={() => navigateToFloor(FLOORS[5].id)}
          sectionRef={(el) => {
            sectionRefs.current.profilo = el;
          }}
        >
          <div className="space-y-4 border-t border-[#b45309]/28 pt-4 text-sm leading-relaxed text-[#0f172a] dark:border-[#f5c451]/26 dark:text-[#f1f5f9] sm:text-[15px]">
            {CANDIDATE_INFO.profileParagraphs.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
        </StorySection>

        {/* FLOOR 05 (EXECUTIVE PENTHOUSE — PRESENT) — ZENITH GLOBAL S.P.A. */}
        <StorySection
          floor={FLOORS[5]}
          isDark={isDark}
          isActive={activeChapter === 'zenith'}
          focusProximity={focusProximity.zenith}
          maxWidthClass="max-w-2xl lg:max-w-xl xl:max-w-2xl"
          onNextFloor={() => navigateToFloor(FLOORS[6].id)}
          sectionRef={(el) => {
            sectionRefs.current.zenith = el;
          }}
        >
          <div className="space-y-4 border-t border-[#047857]/28 pt-4 dark:border-[#34d399]/28">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#334155] dark:text-[#cbd5e1]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0f172a] dark:text-[#ffffff]">
                <Building2 className="h-3.5 w-3.5 text-[#047857] dark:text-[#34d399]" aria-hidden="true" />
                Zenith Global S.p.A.
              </span>
              <span className="inline-flex items-center gap-1 font-mono-num font-semibold text-[#b45309] dark:text-[#f5c451]">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                01/2024 – Present
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Rome, Italy
              </span>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#047857] dark:text-[#34d399]">
                Key Responsibilities · Risk Management &amp; Governance
              </div>
              <ul className="grid grid-cols-1 gap-x-5 gap-y-2 sm:grid-cols-2">
                {ZENITH_DUTIES.map((duty) => (
                  <li
                    key={duty}
                    className="flex items-start gap-2 text-xs leading-relaxed text-[#0f172a] dark:text-[#f1f5f9] sm:text-[13px]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#34d399]" aria-hidden="true" />
                    <span>{duty}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </StorySection>

        {/* ROOFTOP TERRACE — CONTACT & RESUME PDF */}
        <StorySection
          floor={FLOORS[6]}
          isDark={isDark}
          isActive={activeChapter === 'contatti'}
          isLastFloor
          focusProximity={focusProximity.contatti}
          maxWidthClass="max-w-3xl"
          sectionRef={(el) => {
            sectionRefs.current.contatti = el;
          }}
        >
          <div className="space-y-5">
            <div className="grid grid-cols-1 divide-y divide-slate-900/14 border-y border-slate-900/18 dark:divide-slate-200/14 dark:border-slate-200/18 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <div className="flex items-center gap-3.5 py-3.5 sm:pr-6">
                <MapPin className="h-5 w-5 shrink-0 text-[#b45309] dark:text-[#f5c451]" aria-hidden="true" />
                <div>
                  <div className="text-[11px] text-[#334155] dark:text-[#cbd5e1]">Location</div>
                  <div className="text-sm font-medium text-[#0f172a] dark:text-[#ffffff]">
                    {CANDIDATE_INFO.location}
                  </div>
                </div>
              </div>

              <a
                href={CANDIDATE_INFO.phoneHref}
                className="flex items-center gap-3.5 py-3.5 transition-colors hover:text-[#0369a1] dark:hover:text-[#38bdf8] sm:pl-6"
              >
                <Phone className="h-5 w-5 shrink-0 text-[#0369a1] dark:text-[#38bdf8]" aria-hidden="true" />
                <div>
                  <div className="text-[11px] text-[#334155] dark:text-[#cbd5e1]">Phone</div>
                  <div className="font-mono-num text-sm font-medium text-[#0f172a] dark:text-[#ffffff]">
                    {CANDIDATE_INFO.phoneDisplay}
                  </div>
                </div>
              </a>
            </div>

            <div className="grid grid-cols-1 divide-y divide-slate-900/14 border-b border-slate-900/18 pb-1 dark:divide-slate-200/14 dark:border-slate-200/18 sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:pb-2">
              <a
                href={CANDIDATE_INFO.emailHref}
                className="flex items-center gap-3.5 py-3.5 transition-colors hover:text-[#0369a1] dark:hover:text-[#38bdf8] sm:pr-6"
              >
                <Mail className="h-5 w-5 shrink-0 text-[#0369a1] dark:text-[#38bdf8]" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[11px] text-[#334155] dark:text-[#cbd5e1]">Email</div>
                  <div className="truncate text-sm font-medium text-[#0f172a] dark:text-[#ffffff]">
                    {CANDIDATE_INFO.email}
                  </div>
                </div>
              </a>

              <div className="flex items-center gap-3.5 py-3.5 sm:pl-6">
                <Calendar className="h-5 w-5 shrink-0 text-[#047857] dark:text-[#34d399]" aria-hidden="true" />
                <div>
                  <div className="text-[11px] text-[#334155] dark:text-[#cbd5e1]">Date of Birth</div>
                  <div className="font-mono-num text-sm font-medium text-[#0f172a] dark:text-[#ffffff]">
                    {CANDIDATE_INFO.birthDate}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <a
                href={CANDIDATE_INFO.cvPdfPath}
                download={CANDIDATE_INFO.cvPdfFilename}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#0369a1] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#075985] dark:bg-[#38bdf8] dark:text-[#0b101b] dark:hover:bg-[#7dd3fc]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download Full Resume (PDF)</span>
              </a>

              <button
                type="button"
                onClick={() => navigateToFloor('home')}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap text-xs font-semibold text-[#0f172a] transition-colors hover:text-[#b45309] dark:text-[#f5c451] dark:hover:text-[#ffffff]"
              >
                <span>Return to Executive Lobby</span>
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <footer className="pt-3 text-left text-[11px] leading-relaxed text-[#334155] dark:text-[#cbd5e1]">
              {CANDIDATE_INFO.gdprNotice}
            </footer>
          </div>
        </StorySection>
      </main>
    </div>
  );
}
