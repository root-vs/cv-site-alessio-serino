import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { ChevronDown, ChevronUp, TrendingDown, TrendingUp } from 'lucide-react';

interface MarketIndex {
  id: string;
  symbol: string;
  name: string;
  price: string;
  changePct: number;
  points: number[];
}

const MARKET_INDICES: MarketIndex[] = [
  {
    id: 'ftsemib',
    symbol: 'FTSE MIB',
    name: 'Milan Blue Chip Index',
    price: '34,412.80',
    changePct: 0.84,
    points: [33820, 33910, 33865, 34040, 34120, 34095, 34260, 34340, 34412.8],
  },
  {
    id: 'stoxx50',
    symbol: 'STOXX 50',
    name: 'Eurozone Blue Chip',
    price: '4,918.45',
    changePct: 0.52,
    points: [4868, 4882, 4875, 4891, 4888, 4902, 4910, 4906, 4918.45],
  },
  {
    id: 'btp10y',
    symbol: 'BTP 10Y',
    name: 'Italy 10Y Sovereign Yield',
    price: '3.48%',
    changePct: -1.14,
    points: [3.56, 3.55, 3.54, 3.53, 3.52, 3.51, 3.5, 3.49, 3.48],
  },
  {
    id: 'euribor',
    symbol: 'EURIBOR 3M',
    name: 'Interbank Offer Rate',
    price: '2.89%',
    changePct: -0.34,
    points: [2.94, 2.93, 2.93, 2.92, 2.91, 2.91, 2.9, 2.9, 2.89],
  },
];

interface MarketTickerWidgetProps {
  isDark: boolean;
}

export function MarketTickerWidget({ isDark }: MarketTickerWidgetProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isCollapsed, setIsCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [tickShift, setTickShift] = useState(0);
  const svgRef = useRef<SVGSVGElement>(null);

  const current = MARKET_INDICES[activeIdx];
  const isPositive = current.changePct >= 0;

  // Gentle real-time market pulse every 4.5s for subtle live ticker feel
  useEffect(() => {
    const id = window.setInterval(() => {
      setTickShift((prev) => (prev === 0 ? 1 : -prev));
    }, 4500);
    return () => window.clearInterval(id);
  }, []);

  // Auto-cycle index every 9s unless collapsed
  useEffect(() => {
    if (isCollapsed) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % MARKET_INDICES.length);
    }, 9000);
    return () => window.clearInterval(id);
  }, [isCollapsed]);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || isCollapsed) return;

    const w = 132;
    const h = 36;
    const pad = 3;

    const basePts = current.points;
    const livePts = basePts.map((v, idx) =>
      idx === basePts.length - 1 ? v * (1 + tickShift * 0.0004) : v
    );

    const minVal = d3.min(livePts) ?? 0;
    const maxVal = d3.max(livePts) ?? 1;
    const span = Math.max(1e-6, maxVal - minVal);

    const x = d3
      .scaleLinear()
      .domain([0, livePts.length - 1])
      .range([pad, w - pad]);

    const y = d3
      .scaleLinear()
      .domain([minVal - span * 0.12, maxVal + span * 0.12])
      .range([h - pad, pad]);

    const lineColor = isPositive
      ? isDark
        ? '#34d399'
        : '#047857'
      : isDark
      ? '#fb923c'
      : '#c2410c';

    const svg = d3.select(svgEl);
    svg.attr('viewBox', `0 0 ${w} ${h}`);

    const gradId = 'mini-mkt-grad';
    let defs = svg.select<SVGDefsElement>('defs');
    if (defs.empty()) {
      defs = svg.append('defs');
      const grad = defs
        .append('linearGradient')
        .attr('id', gradId)
        .attr('x1', '0%')
        .attr('y1', '0%')
        .attr('x2', '0%')
        .attr('y2', '100%');
      grad.append('stop').attr('class', 'top').attr('offset', '0%');
      grad.append('stop').attr('class', 'bot').attr('offset', '100%');
    }
    svg.select(`#${gradId} .top`).attr('stop-color', lineColor).attr('stop-opacity', 0.34);
    svg.select(`#${gradId} .bot`).attr('stop-color', lineColor).attr('stop-opacity', 0.01);

    const lineGen = d3
      .line<number>()
      .x((_d, i) => x(i))
      .y((d) => y(d))
      .curve(d3.curveMonotoneX);

    const areaGen = d3
      .area<number>()
      .x((_d, i) => x(i))
      .y0(h)
      .y1((d) => y(d))
      .curve(d3.curveMonotoneX);

    let areaPath = svg.select<SVGPathElement>('path.spark-area');
    if (areaPath.empty()) areaPath = svg.append('path').attr('class', 'spark-area');
    areaPath
      .datum(livePts)
      .transition()
      .duration(360)
      .attr('fill', `url(#${gradId})`)
      .attr('d', areaGen);

    let linePath = svg.select<SVGPathElement>('path.spark-line');
    if (linePath.empty()) linePath = svg.append('path').attr('class', 'spark-line');
    linePath
      .datum(livePts)
      .transition()
      .duration(360)
      .attr('fill', 'none')
      .attr('stroke', lineColor)
      .attr('stroke-width', 1.8)
      .attr('d', lineGen);

    let endDot = svg.select<SVGCircleElement>('circle.spark-dot');
    if (endDot.empty()) endDot = svg.append('circle').attr('class', 'spark-dot');
    endDot
      .transition()
      .duration(360)
      .attr('cx', x(livePts.length - 1))
      .attr('cy', y(livePts[livePts.length - 1]))
      .attr('r', 2.4)
      .attr('fill', lineColor);
  }, [current, isDark, isPositive, isCollapsed, tickShift]);

  return (
    <aside
      aria-label="Financial markets ticker"
      className="fixed bottom-3 right-2.5 z-30 w-[164px] rounded-xl border border-slate-900/12 bg-white/88 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.22)] backdrop-blur-md transition-all duration-300 dark:border-slate-200/14 dark:bg-[#0e1525]/88 dark:shadow-[0_14px_36px_-8px_rgba(0,0,0,0.72)] sm:bottom-5 sm:right-4 sm:w-[244px]"
    >
      {/* Top bar of mini browser market card */}
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="font-mono-num truncate text-[10px] font-bold uppercase tracking-wider text-[#0f172a] dark:text-[#f8fafc]">
            {current.symbol}
          </span>
          <span
            className={`font-mono-num inline-flex items-center gap-0.5 text-[10px] font-semibold ${
              isPositive
                ? 'text-[#047857] dark:text-[#34d399]'
                : 'text-[#c2410c] dark:text-[#fb923c]'
            }`}
          >
            {isPositive ? (
              <TrendingUp className="h-3 w-3" aria-hidden="true" />
            ) : (
              <TrendingDown className="h-3 w-3" aria-hidden="true" />
            )}
            {isPositive ? '+' : ''}
            {current.changePct.toFixed(2)}%
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsCollapsed((prev) => !prev)}
          aria-label={isCollapsed ? 'Expand markets widget' : 'Collapse markets widget'}
          aria-expanded={!isCollapsed}
          className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[#475569] transition-colors hover:text-[#0f172a] dark:text-[#94a3b8] dark:hover:text-[#f8fafc]"
        >
          {isCollapsed ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {!isCollapsed && (
        <div className="border-t border-slate-900/10 px-3 pb-2.5 pt-2 dark:border-slate-200/10">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-mono-num text-sm font-bold text-[#0f172a] dark:text-[#f8fafc]">
                {current.price}
              </div>
              <div className="truncate text-[10px] text-[#475569] dark:text-[#94a3b8]">
                {current.name}
              </div>
            </div>

            <svg
              ref={svgRef}
              className="h-[34px] w-[108px] shrink-0 overflow-visible sm:w-[122px]"
              role="img"
              aria-label={`Performance chart for ${current.symbol}`}
            />
          </div>

          {/* Mini index selector strip */}
          <div className="mt-2 grid grid-cols-4 gap-1 border-t border-slate-900/10 pt-1.5 dark:border-slate-200/10">
            {MARKET_INDICES.map((item, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`font-mono-num cursor-pointer truncate rounded px-1 py-0.5 text-[9px] font-semibold transition-colors ${
                    selected
                      ? 'bg-[#0369a1] text-white dark:bg-[#38bdf8] dark:text-[#0b101b]'
                      : 'text-[#475569] hover:text-[#0f172a] dark:text-[#94a3b8] dark:hover:text-[#f8fafc]'
                  }`}
                >
                  {item.symbol.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}
