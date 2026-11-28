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
    name: 'Piazza Affari',
    price: '34.412,80',
    changePct: 0.84,
    points: [33820, 33910, 33865, 34040, 34120, 34095, 34260, 34340, 34412.8],
  },
  {
    id: 'stoxx50',
    symbol: 'STOXX 50',
    name: 'Eurozona Blue Chip',
    price: '4.918,45',
    changePct: 0.52,
    points: [4868, 4882, 4875, 4891, 4888, 4902, 4910, 4906, 4918.45],
  },
  {
    id: 'btp10y',
    symbol: 'BTP 10Y',
    name: 'Rendimento Italia',
    price: '3,48%',
    changePct: -1.14,
    points: [3.56, 3.55, 3.54, 3.53, 3.52, 3.51, 3.5, 3.49, 3.48],
  },
  {
    id: 'euribor',
    symbol: 'EURIBOR 3M',
    name: 'Tasso Interbancario',
    price: '2,89%',
    changePct: -0.34,
    points: [2.94, 2.93, 2.93, 2.92, 2.91, 2.91, 2.9, 2.9, 2.89],
  },
];

interface MarketTickerWidgetProps {
  isDark: boolean;
}

export function MarketTickerWidget({ isDark }: MarketTickerWidgetProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isCollapsed, setIsCollapsed] = useState(false);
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
        ? '#47cbbd'
        : '#0d5e57'
      : isDark
      ? '#eb8859'
      : '#a6441e';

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
    svg.select(`#${gradId} .top`).attr('stop-color', lineColor).attr('stop-opacity', 0.32);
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
      aria-label="Andamento mercati finanziari"
      className="fixed bottom-3 right-3 z-30 w-[212px] rounded-xl border border-[#b3620f]/25 bg-[#fcf5e8]/92 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.28)] backdrop-blur-md transition-all duration-300 dark:border-[#f2ba5c]/24 dark:bg-[#13100c]/88 dark:shadow-[0_14px_36px_-8px_rgba(0,0,0,0.65)] sm:bottom-5 sm:right-6 sm:w-[252px]"
    >
      {/* Top bar of mini browser market card */}
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="font-mono-num truncate text-[10px] font-bold uppercase tracking-wider text-[#1e150c] dark:text-[#fbf2e3]">
            {current.symbol}
          </span>
          <span
            className={`font-mono-num inline-flex items-center gap-0.5 text-[10px] font-semibold ${
              isPositive
                ? 'text-[#0d5e57] dark:text-[#47cbbd]'
                : 'text-[#a6441e] dark:text-[#eb8859]'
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
          aria-label={isCollapsed ? 'Espandi widget mercati' : 'Comprimi widget mercati'}
          aria-expanded={!isCollapsed}
          className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[#664b2c] transition-colors hover:text-[#1e150c] dark:text-[#d7be9a] dark:hover:text-[#fbf2e3]"
        >
          {isCollapsed ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {!isCollapsed && (
        <div className="border-t border-[#b3620f]/14 px-3 pb-2.5 pt-2 dark:border-[#f2ba5c]/14">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-mono-num text-sm font-bold text-[#1e150c] dark:text-[#fbf2e3]">
                {current.price}
              </div>
              <div className="truncate text-[10px] text-[#664b2c] dark:text-[#bba382]">
                {current.name}
              </div>
            </div>

            <svg
              ref={svgRef}
              className="h-[34px] w-[108px] shrink-0 overflow-visible sm:w-[122px]"
              role="img"
              aria-label={`Grafico andamento ${current.symbol}`}
            />
          </div>

          {/* Mini index selector strip */}
          <div className="mt-2 grid grid-cols-4 gap-1 border-t border-[#b3620f]/12 pt-1.5 dark:border-[#f2ba5c]/12">
            {MARKET_INDICES.map((item, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`font-mono-num cursor-pointer truncate rounded px-1 py-0.5 text-[9px] font-semibold transition-colors ${
                    selected
                      ? 'bg-[#0d5e57] text-[#fbf2e3] dark:bg-[#47cbbd] dark:text-[#111917]'
                      : 'text-[#664b2c] hover:text-[#1e150c] dark:text-[#bba382] dark:hover:text-[#fbf2e3]'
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
