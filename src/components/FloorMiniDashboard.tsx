import type { ChapterId } from '../data/riskChronicleData';

interface FloorMiniDashboardProps {
  floorId: ChapterId;
  accentHex: string;
  isDark: boolean;
}

const MINI_META: Record<
  ChapterId,
  {
    kicker: string;
    metricLabel: string;
    metricValue: string;
    bars?: number[];
    points?: string;
    points2?: string;
  }
> = {
  home: {
    kicker: 'CAREER MANDATE ALPHA',
    metricLabel: 'SCOPE',
    metricValue: 'L.130/99 · EY',
    points: '2,26 18,22 36,15 54,10 72,6 90,3',
  },
  formazione: {
    kicker: 'QUANT COMPETENCIES',
    metricLabel: 'HONORS',
    metricValue: '110L × 2',
    bars: [95, 92, 86, 82, 94],
  },
  montemiletto: {
    kicker: 'LEDGER RECONCILIATION',
    metricLabel: 'COMPLIANCE',
    metricValue: '100.0%',
    bars: [85, 92, 74, 95, 89],
  },
  ey: {
    kicker: '6 REGULATED SECTORS',
    metricLabel: 'COVENANTS',
    metricValue: 'CERTIFIED',
    bars: [88, 94, 82, 79, 85, 96],
  },
  profilo: {
    kicker: 'RISK MITIGATION SHIFT',
    metricLabel: 'RESILIENCE',
    metricValue: 'R₀ → R₁',
    points: '2,7 22,9 44,14 66,20 90,25',
    points2: '2,25 22,22 44,17 66,11 90,5',
  },
  zenith: {
    kicker: 'LAW 130/99 · KRI CORRIDOR',
    metricLabel: 'CAPITAL',
    metricValue: 'ICAAP · KRIs',
    bars: [96, 72, 44, 24, 38],
  },
  contatti: {
    kicker: 'EXECUTIVE READINESS',
    metricLabel: 'BASE',
    metricValue: 'ROME · PDF',
    points: '2,26 18,21 34,17 50,12 66,8 82,5 92,2',
  },
};

export function FloorMiniDashboard({ floorId, accentHex, isDark }: FloorMiniDashboardProps) {
  const cfg = MINI_META[floorId];

  return (
    <div
      aria-hidden="true"
      className={`mt-2.5 flex items-center justify-between gap-3 rounded-xl border px-3 py-2 lg:hidden ${
        isDark
          ? 'border-white/10 bg-[#131b2e]/70 text-[#f8fafc]'
          : 'border-slate-900/12 bg-white/75 text-[#0f172a]'
      }`}
      style={{ borderColor: `${accentHex}38` }}
    >
      <div className="min-w-0">
        <div
          className="font-mono-num truncate text-[9px] font-semibold uppercase tracking-wider"
          style={{ color: accentHex }}
        >
          {cfg.kicker}
        </div>
        <div className="font-mono-num mt-0.5 flex items-baseline gap-1.5 text-[11px] font-bold">
          <span className="text-[9.5px] font-medium text-[#64748b] dark:text-[#94a3b8]">
            {cfg.metricLabel}:
          </span>
          <span>{cfg.metricValue}</span>
        </div>
      </div>

      {/* Bespoke Inline Mini Vector Graphic */}
      <div className="shrink-0">
        {floorId === 'formazione' ? (
          <svg width="40" height="32" viewBox="0 0 40 32" className="overflow-visible">
            <polygon
              points="20,2 33,9 33,23 20,30 7,23 7,9"
              fill="none"
              stroke={isDark ? 'rgba(148,163,184,0.28)' : 'rgba(15,23,42,0.2)'}
              strokeWidth="1"
            />
            <polygon
              points="20,4 31,10 29,22 20,26 10,21 9,10"
              fill={accentHex}
              fillOpacity="0.28"
              stroke={accentHex}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        ) : cfg.bars ? (
          <svg width="94" height="28" viewBox="0 0 94 28" className="overflow-visible">
            {cfg.bars.map((val, idx) => {
              const slot = 94 / cfg.bars!.length;
              const bw = Math.max(6, slot - 5);
              const bh = Math.max(4, (val / 100) * 24);
              const x = idx * slot + 2;
              const y = 26 - bh;
              return (
                <rect
                  key={idx}
                  x={x}
                  y={y}
                  width={bw}
                  height={bh}
                  rx={2}
                  fill={accentHex}
                  fillOpacity={idx === cfg.bars!.length - 1 ? 0.95 : 0.45 + idx * 0.08}
                />
              );
            })}
          </svg>
        ) : (
          <svg width="94" height="28" viewBox="0 0 94 28" className="overflow-visible">
            <polyline
              fill="none"
              stroke={accentHex}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={cfg.points}
            />
            {cfg.points2 && (
              <polyline
                fill="none"
                stroke={isDark ? '#34d399' : '#047857'}
                strokeWidth="1.8"
                strokeDasharray="3 2"
                strokeLinecap="round"
                points={cfg.points2}
              />
            )}
          </svg>
        )}
      </div>
    </div>
  );
}
