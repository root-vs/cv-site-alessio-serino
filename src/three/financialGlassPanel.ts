// High-DPI Canvas renderer for 7 bespoke architectural etched-glass dashboards,
// each tailored in theme, chart architecture, and color palette to its floor.

export interface GlassPanelDrawOptions {
  floorIndex: number;
  isDark: boolean;
  accentHex: string;
  timeSec: number;
}

interface FloorThemePalette {
  kicker: string;
  title: string;
  secondaryDark: string;
  secondaryLight: string;
  tertiaryDark: string;
  tertiaryLight: string;
}

const FLOOR_THEMES: FloorThemePalette[] = [
  {
    // PT: Overview — Executive Gold + Sovereign Cyan
    kicker: 'EXECUTIVE OVERVIEW · CAREER ALPHA',
    title: 'Governance Mandate & Institutional Scope',
    secondaryDark: '#38bdf8',
    secondaryLight: '#0369a1',
    tertiaryDark: '#fde68a',
    tertiaryLight: '#d97706',
  },
  {
    // P1: Education & Core Skills — Academic Cyan + Ice Blue
    kicker: 'UNIVERSITY OF SALERNO · QUANT PROFILE',
    title: 'Quantitative Competencies & Honors Index',
    secondaryDark: '#818cf8',
    secondaryLight: '#0284c7',
    tertiaryDark: '#bae6fd',
    tertiaryLight: '#0ea5e9',
  },
  {
    // P2: Internship — Copper / Warm Amber + Terracotta
    kicker: 'PUBLIC ACCOUNTING · AVELLINO 2019',
    title: 'Municipal Expenditure & Ledger Reconciliation',
    secondaryDark: '#fdba74',
    secondaryLight: '#ea580c',
    tertiaryDark: '#f5c451',
    tertiaryLight: '#b45309',
  },
  {
    // P3: EY S.P.A. — Audit Cyan + Assurance Gold
    kicker: 'EY S.P.A. · STATUTORY ASSURANCE',
    title: '6 Regulated Sectors & Covenant Assurance',
    secondaryDark: '#f5c451',
    secondaryLight: '#b45309',
    tertiaryDark: '#7dd3fc',
    tertiaryLight: '#0369a1',
  },
  {
    // P4: Risk Governance & Controls — Executive Gold + Heat Copper
    kicker: 'RISK-BASED METHODOLOGY · CONTROLS',
    title: 'Inherent-to-Residual Risk Mitigation Matrix',
    secondaryDark: '#fb923c',
    secondaryLight: '#c2410c',
    tertiaryDark: '#34d399',
    tertiaryLight: '#047857',
  },
  {
    // P5: Zenith Global — Emerald Green + Capital Cyan
    kicker: 'ZENITH GLOBAL · LAW 130/99 & ICAAP',
    title: 'Securitization Tranche Stack & KRI Corridor',
    secondaryDark: '#38bdf8',
    secondaryLight: '#0369a1',
    tertiaryDark: '#6ee7b7',
    tertiaryLight: '#059669',
  },
  {
    // TR: Rooftop Contact — Skyline Gold + Horizon Cyan
    kicker: 'ROOFTOP TERRACE · EXECUTIVE DOSSIER',
    title: 'Readiness Scorecard & Ascent Summary',
    secondaryDark: '#38bdf8',
    secondaryLight: '#b45309',
    tertiaryDark: '#34d399',
    tertiaryLight: '#047857',
  },
];

export function drawFinancialGlassPanel(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: GlassPanelDrawOptions
) {
  const { floorIndex, isDark, accentHex, timeSec } = opts;
  const idx = Math.max(0, Math.min(FLOOR_THEMES.length - 1, floorIndex));
  const theme = FLOOR_THEMES[idx];
  const secondaryHex = isDark ? theme.secondaryDark : theme.secondaryLight;
  const tertiaryHex = isDark ? theme.tertiaryDark : theme.tertiaryLight;

  ctx.clearRect(0, 0, w, h);

  // Architectural frosted glass panel surface tinted subtly by floor accent
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  if (isDark) {
    bgGrad.addColorStop(0, 'rgba(11, 16, 27, 0.72)');
    bgGrad.addColorStop(0.55, 'rgba(15, 23, 42, 0.58)');
    bgGrad.addColorStop(1, 'rgba(19, 27, 46, 0.46)');
  } else {
    bgGrad.addColorStop(0, 'rgba(255, 255, 255, 0.86)');
    bgGrad.addColorStop(1, 'rgba(241, 245, 249, 0.7)');
  }

  ctx.beginPath();
  ctx.roundRect(6, 6, w - 12, h - 12, 20);
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // Subtle tinted inner border glow matching floor accent
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = isDark ? `${accentHex}38` : `${accentHex}44`;
  ctx.stroke();

  // Header top accent bar + corner floor badge
  ctx.fillStyle = accentHex;
  ctx.fillRect(32, 6, 108, 3);

  const badgeText = idx === 0 ? 'PT' : idx === 6 ? 'TR' : `P0${idx}`;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(w - 92, 24, 58, 26, 8);
  ctx.fillStyle = `${accentHex}22`;
  ctx.fill();
  ctx.strokeStyle = `${accentHex}66`;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.fillStyle = accentHex;
  ctx.textAlign = 'center';
  ctx.fillText(badgeText, w - 63, 41);
  ctx.restore();

  // Kicker & Main Title
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillStyle = accentHex;
  ctx.fillText(theme.kicker, 32, 40);

  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
  ctx.fillText(theme.title, 32, 70);

  // Subtle horizontal divider under header
  ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(32, 86);
  ctx.lineTo(w - 32, 86);
  ctx.stroke();

  const areaLeft = 34;
  const areaTop = 104;
  const areaW = w - 68;
  const areaH = h - 196;
  const breath = Math.sin(timeSec * 0.8) * 0.03;

  switch (idx) {
    case 0:
      drawFloor0OverviewDashboard(
        ctx,
        areaLeft,
        areaTop,
        areaW,
        areaH,
        accentHex,
        secondaryHex,
        isDark,
        breath
      );
      break;
    case 1:
      drawFloor1EducationDashboard(
        ctx,
        areaLeft,
        areaTop,
        areaW,
        areaH,
        accentHex,
        secondaryHex,
        tertiaryHex,
        isDark,
        breath
      );
      break;
    case 2:
      drawFloor2InternshipDashboard(
        ctx,
        areaLeft,
        areaTop,
        areaW,
        areaH,
        accentHex,
        secondaryHex,
        isDark,
        breath
      );
      break;
    case 3:
      drawFloor3EyAuditDashboard(
        ctx,
        areaLeft,
        areaTop,
        areaW,
        areaH,
        accentHex,
        secondaryHex,
        tertiaryHex,
        isDark,
        breath
      );
      break;
    case 4:
      drawFloor4RiskMethodDashboard(
        ctx,
        areaLeft,
        areaTop,
        areaW,
        areaH,
        accentHex,
        secondaryHex,
        tertiaryHex,
        isDark,
        breath
      );
      break;
    case 5:
      drawFloor5ZenithDashboard(
        ctx,
        areaLeft,
        areaTop,
        areaW,
        areaH,
        accentHex,
        secondaryHex,
        tertiaryHex,
        isDark,
        breath
      );
      break;
    default:
      drawFloor6RooftopDashboard(
        ctx,
        areaLeft,
        areaTop,
        areaW,
        areaH,
        accentHex,
        secondaryHex,
        tertiaryHex,
        isDark,
        breath
      );
      break;
  }

  // Footer KPI Summary Bar
  const footerTop = h - 72;
  ctx.strokeStyle = isDark ? 'rgba(248, 250, 252, 0.12)' : 'rgba(15, 23, 42, 0.12)';
  ctx.beginPath();
  ctx.moveTo(32, footerTop);
  ctx.lineTo(w - 32, footerTop);
  ctx.stroke();

  const metrics = getFloorMetrics(idx);
  const colStep = (w - 64) / metrics.length;
  metrics.forEach((m, i) => {
    const mx = 32 + i * colStep;
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
    ctx.fillText(m.label, mx, footerTop + 22);

    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.fillStyle = i === 0 ? accentHex : isDark ? '#f8fafc' : '#0f172a';
    ctx.fillText(m.value, mx, footerTop + 44);
  });
}

// =============================================================================
// FLOOR 0 · EXECUTIVE OVERVIEW — Dual-Series Career Scope & Macro Yield Curve
// =============================================================================
function drawFloor0OverviewDashboard(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  width: number,
  height: number,
  accentHex: string,
  secondaryHex: string,
  isDark: boolean,
  breath: number
) {
  drawGrid(ctx, left, top, width, height - 24, 4, 5, isDark);

  const labels = ['2019 B.SC', '2019 PUB', '2021 M.SC', '2022 EY', '2023 SR', '2024+ ZENITH'];
  const scopeVals = [28, 38, 56, 72, 84, 96];
  const macroVals = [42, 46, 51, 61, 66, 72];
  const plotH = height - 24;

  // Secondary curve (Institutional Complexity)
  drawAreaCurve(
    ctx,
    left,
    top,
    width,
    plotH,
    macroVals,
    secondaryHex,
    0.16,
    2.0,
    breath * 0.5,
    true
  );

  // Primary curve (Career Trajectory)
  const pts = drawAreaCurve(
    ctx,
    left,
    top,
    width,
    plotH,
    scopeVals,
    accentHex,
    0.3,
    3.0,
    breath,
    false
  );

  // Glowing milestone nodes + tags
  const tags = ['110L', 'AV', '110L', 'AUDIT', '6 SEC', 'L.130/99'];
  pts.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, i === pts.length - 1 ? 6 : 4.5, 0, Math.PI * 2);
    ctx.fillStyle = isDark ? '#0b101b' : '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = accentHex;
    ctx.stroke();

    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillStyle = accentHex;
    ctx.textAlign = 'center';
    ctx.fillText(tags[i], p.x, p.y - 12);
  });
  ctx.textAlign = 'left';

  // Legend top-left inside plot
  drawLegendDot(ctx, left + 14, top + 18, accentHex, 'CAREER MANDATE SCOPE', isDark);
  drawLegendDot(ctx, left + 195, top + 18, secondaryHex, 'REGULATORY COMPLEXITY', isDark);

  drawXAxisLabels(ctx, left, top + plotH + 18, width, labels, isDark);
}

// =============================================================================
// FLOOR 1 · EDUCATION & CORE SKILLS — Balanced Radar Card + Honors & Toolkit
// =============================================================================
function drawFloor1EducationDashboard(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  width: number,
  height: number,
  accentHex: string,
  secondaryHex: string,
  tertiaryHex: string,
  isDark: boolean,
  breath: number
) {
  const gap = 20;
  const leftCardW = Math.round(width * 0.48);
  const rightCardX = left + leftCardW + gap;
  const rightCardW = width - leftCardW - gap;
  const cardTop = top + 4;
  const cardH = height - 10;

  // ---------------------------------------------------------------------------
  // LEFT SUB-CARD: 6-Axis Quantitative & Analytical Radar
  // ---------------------------------------------------------------------------
  ctx.beginPath();
  ctx.roundRect(left, cardTop, leftCardW, cardH, 14);
  ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.035)' : 'rgba(15, 23, 42, 0.03)';
  ctx.fill();
  ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.1)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.fillStyle = accentHex;
  ctx.fillText('ANALYTICAL COMPETENCY RADAR', left + 18, cardTop + 24);

  const radarCx = left + leftCardW * 0.5;
  const radarCy = cardTop + cardH * 0.55;
  const radius = Math.min(leftCardW * 0.28, cardH * 0.31);

  const axes = [
    { label: 'ECONOMETRICS', score: '96', val: 0.96 },
    { label: 'CORP. FIN', score: '94', val: 0.94 },
    { label: 'STAT. ACCT', score: '92', val: 0.92 },
    { label: 'R STUDIO', score: '84', val: 0.84 },
    { label: 'EXCEL / SAP', score: '91', val: 0.91 },
    { label: 'RISK MODELS', score: '95', val: 0.95 },
  ];

  // Concentric hexagon grid rings
  for (let ring = 1; ring <= 4; ring++) {
    const r = (radius * ring) / 4;
    ctx.beginPath();
    axes.forEach((_, idx) => {
      const ang = -Math.PI / 2 + (idx / axes.length) * Math.PI * 2;
      const x = radarCx + Math.cos(ang) * r;
      const y = radarCy + Math.sin(ang) * r;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.strokeStyle =
      ring === 4
        ? isDark
          ? 'rgba(148, 163, 184, 0.28)'
          : 'rgba(15, 23, 42, 0.2)'
        : isDark
          ? 'rgba(148, 163, 184, 0.13)'
          : 'rgba(15, 23, 42, 0.1)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Axis spokes + crisp non-overlapping labels
  axes.forEach((ax, idx) => {
    const ang = -Math.PI / 2 + (idx / axes.length) * Math.PI * 2;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const ex = radarCx + cosA * radius;
    const ey = radarCy + sinA * radius;

    ctx.beginPath();
    ctx.moveTo(radarCx, radarCy);
    ctx.lineTo(ex, ey);
    ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(15, 23, 42, 0.12)';
    ctx.stroke();

    const labelDist = radius + (Math.abs(cosA) < 0.2 ? 20 : 16);
    const lx = radarCx + cosA * labelDist;
    const ly = radarCy + sinA * labelDist;

    ctx.textAlign = cosA > 0.22 ? 'left' : cosA < -0.22 ? 'right' : 'center';
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = isDark ? '#cbd5e1' : '#334155';
    ctx.fillText(ax.label, lx, ly + (sinA > 0.5 ? 6 : sinA < -0.5 ? -2 : 2));
  });
  ctx.textAlign = 'left';

  // Radar gradient polygon fill
  const polyGrad = ctx.createRadialGradient(radarCx, radarCy, 8, radarCx, radarCy, radius);
  polyGrad.addColorStop(0, `${secondaryHex}30`);
  polyGrad.addColorStop(1, `${accentHex}58`);

  const vertexPts = axes.map((ax, idx) => {
    const ang = -Math.PI / 2 + (idx / axes.length) * Math.PI * 2;
    const r = radius * Math.min(1, ax.val * (1 + breath * 0.28));
    return {
      x: radarCx + Math.cos(ang) * r,
      y: radarCy + Math.sin(ang) * r,
      score: ax.score,
    };
  });

  ctx.beginPath();
  vertexPts.forEach((pt, idx) => {
    if (idx === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.closePath();
  ctx.fillStyle = polyGrad;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = accentHex;
  ctx.stroke();

  // Glowing vertex markers
  vertexPts.forEach((pt) => {
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = isDark ? '#0b101b' : '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = tertiaryHex;
    ctx.stroke();
  });

  // ---------------------------------------------------------------------------
  // RIGHT TOP: Dual Summa Cum Laude Academic Cards
  // ---------------------------------------------------------------------------
  const degrees = [
    {
      title: 'M.SC. ECONOMICS & FINANCE',
      sub: '09/2021 · UNIV. OF SALERNO',
      badge: 'SUMMA CUM LAUDE',
      score: '110L',
      color: accentHex,
    },
    {
      title: 'B.SC. BUSINESS ADMIN',
      sub: '09/2019 · UNIV. OF SALERNO',
      badge: 'SUMMA CUM LAUDE',
      score: '110L',
      color: secondaryHex,
    },
  ];

  degrees.forEach((deg, i) => {
    const cy = cardTop + i * 86;
    ctx.beginPath();
    ctx.roundRect(rightCardX, cy, rightCardW, 74, 12);
    ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(15, 23, 42, 0.035)';
    ctx.fill();
    ctx.strokeStyle = `${deg.color}48`;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Circular precision laurel gauge
    const gx = rightCardX + 38;
    const gy = cy + 37;
    ctx.beginPath();
    ctx.arc(gx, gy, 22, 0, Math.PI * 2);
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(gx, gy, 22, -Math.PI / 2, Math.PI * 1.5);
    ctx.strokeStyle = deg.color;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.font = '700 11.5px "JetBrains Mono", monospace';
    ctx.fillStyle = deg.color;
    ctx.textAlign = 'center';
    ctx.fillText(deg.score, gx, gy + 4);
    ctx.textAlign = 'left';

    ctx.font = '700 12.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
    ctx.fillText(deg.title, rightCardX + 74, cy + 29);

    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
    ctx.fillText(deg.sub, rightCardX + 74, cy + 48);

    // Subtle right badge
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = deg.color;
    ctx.textAlign = 'right';
    ctx.fillText('110/110', rightCardX + rightCardW - 14, cy + 48);
    ctx.textAlign = 'left';
  });

  // ---------------------------------------------------------------------------
  // RIGHT BOTTOM: Segmented Quantitative & Language Proficiency Card
  // ---------------------------------------------------------------------------
  const toolsBoxTop = cardTop + 174;
  const toolsBoxH = cardH - 174;
  ctx.beginPath();
  ctx.roundRect(rightCardX, toolsBoxTop, rightCardW, toolsBoxH, 12);
  ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.035)' : 'rgba(15, 23, 42, 0.03)';
  ctx.fill();
  ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.1)';
  ctx.stroke();

  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.fillStyle = accentHex;
  ctx.fillText('QUANT STACK & LANGUAGES', rightCardX + 16, toolsBoxTop + 23);

  const tools = [
    { name: 'EXCEL / OFFICE SUITE', tag: 'ADV', segments: 10, col: accentHex },
    { name: 'SAP GUI ERP', tag: 'OP', segments: 8, col: tertiaryHex },
    { name: 'R PROGRAMMING', tag: 'STAT', segments: 8, col: secondaryHex },
    { name: 'ENGLISH / ITALIAN', tag: 'B2 · NATIVE', segments: 9, col: accentHex },
  ];

  const rowStart = toolsBoxTop + 46;
  const rowStep = 40;
  const totalSegs = 10;
  const segAreaX = rightCardX + 16;
  const segAreaW = rightCardW - 32;
  const segGap = 4;
  const segW = (segAreaW - segGap * (totalSegs - 1)) / totalSegs;

  tools.forEach((t, i) => {
    const ry = rowStart + i * rowStep;
    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = isDark ? '#e2e8f0' : '#1e293b';
    ctx.fillText(t.name, segAreaX, ry);

    ctx.textAlign = 'right';
    ctx.fillStyle = t.col;
    ctx.fillText(t.tag, segAreaX + segAreaW, ry);
    ctx.textAlign = 'left';

    for (let s = 0; s < totalSegs; s++) {
      const sx = segAreaX + s * (segW + segGap);
      const sy = ry + 7;
      const active = s < t.segments;
      ctx.beginPath();
      ctx.roundRect(sx, sy, segW, 7, 2);
      ctx.fillStyle = active
        ? t.col
        : isDark
          ? 'rgba(255, 255, 255, 0.09)'
          : 'rgba(15, 23, 42, 0.09)';
      ctx.globalAlpha = active ? 0.52 + (s / totalSegs) * 0.48 : 1;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  });
}

// =============================================================================
// FLOOR 2 · INTERNSHIP — Paired Budget vs Verified Expenditure + Compliance Ring
// =============================================================================
function drawFloor2InternshipDashboard(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  width: number,
  height: number,
  accentHex: string,
  secondaryHex: string,
  isDark: boolean,
  breath: number
) {
  const chartW = width * 0.67;
  const plotH = height - 28;
  drawGrid(ctx, left, top, chartW, plotH, 4, 4, isDark);

  const items = [
    { label: 'EXPENSES', bud: 86, act: 85 },
    { label: 'LEDGER', bud: 92, act: 92 },
    { label: 'TREASURY', bud: 74, act: 73 },
    { label: 'VOUCHERS', bud: 95, act: 95 },
    { label: 'FILINGS', bud: 89, act: 89 },
  ];

  const slotW = chartW / items.length;
  const barW = Math.min(24, slotW * 0.28);

  items.forEach((it, i) => {
    const cx = left + i * slotW + slotW * 0.5;
    const hBud = ((it.bud / 100) * (plotH - 26)) * (1 + breath * 0.4);
    const hAct = ((it.act / 100) * (plotH - 26)) * (1 - breath * 0.2);

    // Budget bar (secondary muted)
    ctx.beginPath();
    ctx.roundRect(cx - barW - 3, top + plotH - hBud, barW, hBud, [5, 5, 0, 0]);
    ctx.fillStyle = isDark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(100, 116, 139, 0.25)';
    ctx.fill();

    // Verified actual bar (accent copper/orange)
    const grad = ctx.createLinearGradient(0, top + plotH - hAct, 0, top + plotH);
    grad.addColorStop(0, accentHex);
    grad.addColorStop(1, `${secondaryHex}44`);
    ctx.beginPath();
    ctx.roundRect(cx + 3, top + plotH - hAct, barW, hAct, [5, 5, 0, 0]);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
    ctx.textAlign = 'center';
    ctx.fillText(it.label, cx, top + plotH + 18);
  });
  ctx.textAlign = 'left';

  drawLegendDot(ctx, left + 12, top + 16, 'rgba(148,163,184,0.6)', 'BUDGET ALLOCATION', isDark);
  drawLegendDot(ctx, left + 172, top + 16, accentHex, 'VERIFIED EXPENDITURE', isDark);

  // Right Side: Compliance Audit Gauge + Checklist
  const rx = left + chartW + 26;
  const rw = width - chartW - 26;
  const cx = rx + rw * 0.5;
  const cy = top + 92;

  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 56, -Math.PI / 2, Math.PI * 1.5);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillStyle = accentHex;
  ctx.fillText('100%', cx, cy + 4);
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillStyle = isDark ? '#cbd5e1' : '#334155';
  ctx.fillText('RECONCILED', cx, cy + 22);
  ctx.textAlign = 'left';

  const checks = [
    'EXPENDITURE VERIFIED',
    'STATUTORY BOOKS OK',
    'MUNICIPAL COMPLIANCE',
  ];
  checks.forEach((chk, i) => {
    const y = top + 188 + i * 44;
    ctx.beginPath();
    ctx.roundRect(rx, y, rw, 34, 8);
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.04)';
    ctx.fill();
    ctx.strokeStyle = `${accentHex}38`;
    ctx.stroke();

    ctx.fillStyle = accentHex;
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText('✓', rx + 12, y + 21);

    ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    ctx.fillText(chk, rx + 30, y + 21);
  });
}

// =============================================================================
// FLOOR 3 · EY S.P.A. — 6-Sector Coverage Ring + Audit & Covenant Meters
// =============================================================================
function drawFloor3EyAuditDashboard(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  width: number,
  height: number,
  accentHex: string,
  secondaryHex: string,
  tertiaryHex: string,
  isDark: boolean,
  breath: number
) {
  const cx = left + width * 0.27;
  const cy = top + height * 0.5;
  const outerR = Math.min(width * 0.21, height * 0.39);
  const innerR = outerR * 0.58;

  const sectors = [
    { label: '106 TUB', weight: 0.2, col: accentHex },
    { label: 'BANKS', weight: 0.22, col: secondaryHex },
    { label: 'SGR/FUNDS', weight: 0.16, col: tertiaryHex },
    { label: 'EMI', weight: 0.14, col: accentHex },
    { label: 'PAWN CR.', weight: 0.14, col: secondaryHex },
    { label: 'START-UP', weight: 0.14, col: tertiaryHex },
  ];

  let startAng = -Math.PI / 2 + breath * 0.35;
  const gap = 0.045;

  sectors.forEach((sec) => {
    const sweep = sec.weight * Math.PI * 2 - gap;
    const midAng = startAng + sweep * 0.5;

    ctx.beginPath();
    ctx.arc(cx, cy, outerR, startAng, startAng + sweep);
    ctx.arc(cx, cy, innerR, startAng + sweep, startAng, true);
    ctx.closePath();
    ctx.fillStyle = `${sec.col}cc`;
    ctx.fill();

    // Label radial pin
    const lx = cx + Math.cos(midAng) * (outerR + 22);
    const ly = cy + Math.sin(midAng) * (outerR + 20);
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillStyle = isDark ? '#e2e8f0' : '#1e293b';
    ctx.textAlign = Math.cos(midAng) > 0.2 ? 'left' : Math.cos(midAng) < -0.2 ? 'right' : 'center';
    ctx.fillText(sec.label, lx, ly + 4);

    startAng += sweep + gap;
  });

  ctx.textAlign = 'center';
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
  ctx.fillText('06', cx, cy + 4);
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillStyle = accentHex;
  ctx.fillText('SECTORS', cx, cy + 20);
  ctx.textAlign = 'left';

  // Right Side: Assurance & Financial Covenant Headroom Meters
  const rx = left + width * 0.55;
  const rw = width * 0.45;
  const meters = [
    { name: 'STATUTORY AUDIT (ANNUAL/INTERIM)', status: 'CERTIFIED', pct: 0.96, col: accentHex },
    { name: 'TAX AUDIT (IRES · IRAP · FORM 770)', status: 'VERIFIED', pct: 0.94, col: secondaryHex },
    { name: 'FINANCIAL COVENANTS HEADROOM', status: 'COMPLIANT', pct: 0.89, col: accentHex },
    { name: 'POOL AUDIT & ANALYTICAL REVIEW', status: 'COMPLETED', pct: 0.92, col: tertiaryHex },
    { name: 'RISK MAPPING & BOOKKEEPING', status: 'ASSURED', pct: 0.95, col: secondaryHex },
  ];

  meters.forEach((m, i) => {
    const y = top + 14 + i * 64;
    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = isDark ? '#cbd5e1' : '#334155';
    ctx.fillText(m.name, rx, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = m.col;
    ctx.fillText(m.status, rx + rw, y);
    ctx.textAlign = 'left';

    ctx.beginPath();
    ctx.roundRect(rx, y + 10, rw, 12, 6);
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.08)';
    ctx.fill();

    const fillW = rw * Math.min(1, m.pct * (1 + breath * 0.15));
    const grad = ctx.createLinearGradient(rx, 0, rx + fillW, 0);
    grad.addColorStop(0, `${m.col}77`);
    grad.addColorStop(1, m.col);
    ctx.beginPath();
    ctx.roundRect(rx, y + 10, fillW, 12, 6);
    ctx.fillStyle = grad;
    ctx.fill();

    // Threshold tick at 80%
    ctx.strokeStyle = isDark ? 'rgba(248,250,252,0.4)' : 'rgba(15,23,42,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rx + rw * 0.8, y + 7);
    ctx.lineTo(rx + rw * 0.8, y + 25);
    ctx.stroke();
  });
}

// =============================================================================
// FLOOR 4 · RISK GOVERNANCE — 4x4 Heatmap Matrix + Control Pillar Bars
// =============================================================================
function drawFloor4RiskMethodDashboard(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  width: number,
  height: number,
  accentHex: string,
  secondaryHex: string,
  tertiaryHex: string,
  isDark: boolean,
  breath: number
) {
  const matSize = Math.min(width * 0.42, height - 36);
  const matLeft = left + 26;
  const matTop = top + 10;
  const cell = matSize / 4;

  // 4x4 Risk Heatmap Cells (Likelihood X vs Impact Y)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const severity = 3 - row + col; // 0 (low bottom-left) .. 6 (high top-right)
      let fill: string;
      if (severity >= 5) {
        fill = isDark ? 'rgba(251, 146, 60, 0.34)' : 'rgba(194, 65, 12, 0.24)';
      } else if (severity >= 3) {
        fill = isDark ? 'rgba(245, 196, 81, 0.24)' : 'rgba(180, 83, 9, 0.18)';
      } else {
        fill = isDark ? 'rgba(52, 211, 153, 0.18)' : 'rgba(4, 120, 87, 0.14)';
      }
      ctx.beginPath();
      ctx.roundRect(matLeft + col * cell + 2, matTop + row * cell + 2, cell - 4, cell - 4, 6);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
      ctx.stroke();
    }
  }

  // Axis Labels
  ctx.save();
  ctx.translate(matLeft - 14, matTop + matSize * 0.5);
  ctx.rotate(-Math.PI / 2);
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
  ctx.textAlign = 'center';
  ctx.fillText('IMPACT SEVERITY →', 0, 0);
  ctx.restore();

  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
  ctx.textAlign = 'center';
  ctx.fillText('LIKELIHOOD PROBABILITY →', matLeft + matSize * 0.5, matTop + matSize + 18);
  ctx.textAlign = 'left';

  // Inherent (R0) -> Residual (R1) Risk Mitigation Vector
  const r0x = matLeft + cell * 3.15;
  const r0y = matTop + cell * 0.75;
  const r1x = matLeft + cell * 1.1;
  const r1y = matTop + cell * 2.85;

  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(r0x, r0y);
  ctx.lineTo(r1x, r1y);
  ctx.stroke();
  ctx.restore();

  // R0 Dot (Inherent)
  ctx.beginPath();
  ctx.arc(r0x, r0y, 8, 0, Math.PI * 2);
  ctx.fillStyle = secondaryHex;
  ctx.fill();
  ctx.font = '700 10px "JetBrains Mono", monospace';
  ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
  ctx.fillText('R₀ INHERENT', r0x - 68, r0y - 12);

  // R1 Dot (Residual after internal controls)
  ctx.beginPath();
  ctx.arc(r1x, r1y, 9 + breath * 25, 0, Math.PI * 2);
  ctx.fillStyle = tertiaryHex;
  ctx.fill();
  ctx.fillStyle = tertiaryHex;
  ctx.fillText('R₁ RESIDUAL', r1x - 20, r1y + 22);

  // Right Side: Governance & Control Effectiveness Bars
  const rx = matLeft + matSize + 36;
  const rw = width - (rx - left);
  const pillars = [
    { label: 'GOVERNANCE & BOARD OVERSIGHT', val: 95, col: accentHex },
    { label: 'PROCESS DESIGN & CONTROLS', val: 92, col: secondaryHex },
    { label: 'SUPERVISORY RESILIENCE', val: 94, col: tertiaryHex },
    { label: 'MITIGATION EFFECTIVENESS', val: 88, col: accentHex },
  ];

  pillars.forEach((p, i) => {
    const py = top + 20 + i * 74;
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = isDark ? '#cbd5e1' : '#334155';
    ctx.fillText(p.label, rx, py);

    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillStyle = p.col;
    ctx.textAlign = 'right';
    ctx.fillText(`${p.val}%`, rx + rw, py);
    ctx.textAlign = 'left';

    ctx.beginPath();
    ctx.roundRect(rx, py + 12, rw, 14, 7);
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.08)';
    ctx.fill();

    ctx.beginPath();
    ctx.roundRect(rx, py + 12, rw * (p.val / 100), 14, 7);
    ctx.fillStyle = p.col;
    ctx.fill();
  });
}

// =============================================================================
// FLOOR 5 · ZENITH GLOBAL — Law 130/99 Tranche Waterfall + KRI Corridor Trend
// =============================================================================
function drawFloor5ZenithDashboard(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  width: number,
  height: number,
  accentHex: string,
  secondaryHex: string,
  tertiaryHex: string,
  isDark: boolean,
  breath: number
) {
  const halfW = width * 0.47;
  const plotH = height - 28;

  // Left Half: Law 130/99 SPV Tranche Waterfall
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillStyle = accentHex;
  ctx.fillText('LAW 130/99 SPV CAPITAL STACK', left, top + 8);

  const tranches = [
    { lbl: 'POOL', val: 96, col: secondaryHex },
    { lbl: 'SNR A', val: 72, col: accentHex },
    { lbl: 'MEZZ B', val: 44, col: tertiaryHex },
    { lbl: 'JUNIOR', val: 24, col: accentHex },
    { lbl: 'CASH RES', val: 38, col: secondaryHex },
  ];
  const barSlot = halfW / tranches.length;
  const barW = Math.min(34, barSlot * 0.56);

  drawGrid(ctx, left, top + 20, halfW, plotH - 20, 3, 4, isDark);
  tranches.forEach((tr, i) => {
    const bx = left + i * barSlot + (barSlot - barW) * 0.5;
    const bh = ((tr.val / 100) * (plotH - 40)) * (1 + (i % 2 === 0 ? breath * 0.3 : -breath * 0.2));
    const by = top + plotH - bh;

    const grad = ctx.createLinearGradient(0, by, 0, top + plotH);
    grad.addColorStop(0, tr.col);
    grad.addColorStop(1, `${tr.col}28`);
    ctx.beginPath();
    ctx.roundRect(bx, by, barW, bh, [6, 6, 0, 0]);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
    ctx.textAlign = 'center';
    ctx.fillText(tr.lbl, bx + barW * 0.5, top + plotH + 18);
  });
  ctx.textAlign = 'left';

  // Right Half: KRI Monitoring & ICAAP Tolerance Corridor
  const rx = left + halfW + 34;
  const rw = width - halfW - 34;

  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillStyle = secondaryHex;
  ctx.fillText('KRI CORRIDOR & ICAAP THRESHOLD', rx, top + 8);

  drawGrid(ctx, rx, top + 20, rw, plotH - 20, 3, 5, isDark);

  // Tolerance ceiling dashed line
  const limitY = top + 58;
  ctx.save();
  ctx.setLineDash([6, 5]);
  ctx.strokeStyle = isDark ? 'rgba(251, 146, 60, 0.78)' : 'rgba(194, 65, 12, 0.78)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(rx, limitY);
  ctx.lineTo(rx + rw, limitY);
  ctx.stroke();
  ctx.restore();

  ctx.font = '600 9.5px "JetBrains Mono", monospace';
  ctx.fillStyle = isDark ? '#fb923c' : '#c2410c';
  ctx.textAlign = 'right';
  ctx.fillText('RISK APPETITE LIMIT', rx + rw - 6, limitY - 7);
  ctx.textAlign = 'left';

  const kriVals = [32, 41, 36, 48, 39, 34, 29];
  const kriLabels = ['Q1', 'Q2', 'Q3', 'Q4', 'Q1', 'Q2', 'NOW'];
  drawAreaCurve(ctx, rx, top + 20, rw, plotH - 20, kriVals, accentHex, 0.32, 2.8, breath, false);
  drawXAxisLabels(ctx, rx, top + plotH + 18, rw, kriLabels, isDark);
}

// =============================================================================
// FLOOR 6 · ROOFTOP TERRACE — Executive Readiness & Horizon Ascent Summary
// =============================================================================
function drawFloor6RooftopDashboard(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  width: number,
  height: number,
  accentHex: string,
  secondaryHex: string,
  tertiaryHex: string,
  isDark: boolean,
  breath: number
) {
  // Top Half: Career Ascent Skyline Profile (PT -> TR)
  const curveH = height * 0.48;
  drawGrid(ctx, left, top, width, curveH, 3, 6, isDark);

  const floors = ['PT', 'P1', 'P2', 'P3', 'P4', 'P5', 'TR'];
  const altitude = [14, 28, 42, 60, 74, 88, 96];
  const pts = drawAreaCurve(ctx, left, top, width, curveH, altitude, accentHex, 0.28, 2.8, breath * 0.4, false);

  pts.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, i === pts.length - 1 ? 6 : 4, 0, Math.PI * 2);
    ctx.fillStyle = i === pts.length - 1 ? tertiaryHex : secondaryHex;
    ctx.fill();
  });
  drawXAxisLabels(ctx, left, top + curveH + 18, width, floors, isDark);

  // Bottom Half: 3 Executive Pillar Summary Cards
  const cardTop = top + curveH + 38;
  const cardH = height - curveH - 42;
  const gap = 16;
  const cardW = (width - gap * 2) / 3;

  const cards = [
    { tag: 'ACADEMIC', metric: '110L × 2', desc: 'UNISA ECON & FIN', col: secondaryHex },
    { tag: 'ASSURANCE', metric: 'EY S.P.A.', desc: '6 SECTORS · SR. AUDIT', col: accentHex },
    { tag: 'CURRENT', metric: 'ZENITH', desc: 'LAW 130/99 RISK MGMT', col: tertiaryHex },
  ];

  cards.forEach((c, i) => {
    const cx = left + i * (cardW + gap);
    ctx.beginPath();
    ctx.roundRect(cx, cardTop, cardW, cardH, 12);
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.045)' : 'rgba(15,23,42,0.04)';
    ctx.fill();
    ctx.strokeStyle = `${c.col}48`;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = c.col;
    ctx.fillRect(cx + 16, cardTop + 14, 34, 2.5);

    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillStyle = c.col;
    ctx.fillText(c.tag, cx + 16, cardTop + 34);

    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
    ctx.fillText(c.metric, cx + 16, cardTop + 62);

    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
    ctx.fillText(c.desc, cx + 16, cardTop + 84);
  });
}

// =============================================================================
// SHARED VECTOR HELPERS
// =============================================================================
function drawGrid(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  width: number,
  height: number,
  rows: number,
  cols: number,
  isDark: boolean
) {
  ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.11)' : 'rgba(15, 23, 42, 0.08)';
  ctx.lineWidth = 1;
  for (let r = 0; r <= rows; r++) {
    const y = top + (r / rows) * height;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(left + width, y);
    ctx.stroke();
  }
  for (let c = 0; c <= cols; c++) {
    const x = left + (c / cols) * width;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, top + height);
    ctx.stroke();
  }
}

function drawAreaCurve(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  width: number,
  height: number,
  values: number[],
  strokeHex: string,
  fillAlpha: number,
  lineWidth: number,
  breath: number,
  dashed: boolean
): Array<{ x: number; y: number }> {
  const minVal = 0;
  const maxVal = 105;
  const coords = values.map((v, i) => {
    const x = left + (i / Math.max(1, values.length - 1)) * width;
    const adj = v * (1 + Math.sin(i * 1.1) * breath);
    const norm = Math.max(0.04, Math.min(0.96, (adj - minVal) / (maxVal - minVal)));
    const y = top + height - norm * (height - 16) - 6;
    return { x, y };
  });

  if (fillAlpha > 0) {
    const alphaHex = Math.round(fillAlpha * 255)
      .toString(16)
      .padStart(2, '0');
    const grad = ctx.createLinearGradient(0, top, 0, top + height);
    grad.addColorStop(0, `${strokeHex}${alphaHex}`);
    grad.addColorStop(1, `${strokeHex}02`);

    ctx.beginPath();
    ctx.moveTo(coords[0].x, top + height);
    ctx.lineTo(coords[0].x, coords[0].y);
    for (let i = 0; i < coords.length - 1; i++) {
      const mx = (coords[i].x + coords[i + 1].x) * 0.5;
      const my = (coords[i].y + coords[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(coords[i].x, coords[i].y, mx, my);
    }
    const last = coords[coords.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.lineTo(last.x, top + height);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  }

  ctx.save();
  if (dashed) ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(coords[0].x, coords[0].y);
  for (let i = 0; i < coords.length - 1; i++) {
    const mx = (coords[i].x + coords[i + 1].x) * 0.5;
    const my = (coords[i].y + coords[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(coords[i].x, coords[i].y, mx, my);
  }
  const last = coords[coords.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = strokeHex;
  ctx.stroke();
  ctx.restore();

  return coords;
}

function drawXAxisLabels(
  ctx: CanvasRenderingContext2D,
  left: number,
  y: number,
  width: number,
  labels: string[],
  isDark: boolean
) {
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
  labels.forEach((lbl, i) => {
    const x = left + (i / Math.max(1, labels.length - 1)) * width;
    ctx.textAlign = i === 0 ? 'left' : i === labels.length - 1 ? 'right' : 'center';
    ctx.fillText(lbl, x, y);
  });
  ctx.textAlign = 'left';
}

function drawLegendDot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  label: string,
  isDark: boolean
) {
  ctx.beginPath();
  ctx.arc(x, y - 3, 4, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();

  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillStyle = isDark ? '#cbd5e1' : '#334155';
  ctx.fillText(label, x + 9, y);
}

function getFloorMetrics(floorIndex: number): Array<{ label: string; value: string }> {
  switch (floorIndex) {
    case 0:
      return [
        { label: 'CURRENT ROLE', value: 'RISK MANAGEMENT' },
        { label: 'AUDIT TRACK', value: 'EY SENIOR AUDITOR' },
        { label: 'EDUCATION', value: '2× 110/110 LAUDE' },
      ];
    case 1:
      return [
        { label: 'M.SC. SALERNO', value: '110L / 110' },
        { label: 'B.SC. SALERNO', value: '110L / 110' },
        { label: 'QUANT TOOLS', value: 'R · SAP · EXCEL' },
      ];
    case 2:
      return [
        { label: 'COMPLIANCE', value: '100.0%' },
        { label: 'RECONCILIATION', value: 'VERIFIED' },
        { label: 'TENURE', value: '04–05/2019' },
      ];
    case 3:
      return [
        { label: 'SECTORS AUDITED', value: '06 REGULATED' },
        { label: 'COVENANTS', value: 'CERTIFIED' },
        { label: 'TAX / STATUTORY', value: 'EY S.P.A.' },
      ];
    case 4:
      return [
        { label: 'METHODOLOGY', value: 'RISK-BASED' },
        { label: 'OVERSIGHT', value: 'BOARD / SUPV.' },
        { label: 'CONTROLS', value: 'RESILIENT' },
      ];
    case 5:
      return [
        { label: 'LAW 130/99', value: 'SECURITIZATION' },
        { label: 'CAPITAL', value: 'ICAAP · KRIs' },
        { label: 'GOVERNANCE', value: 'RISK COMMITTEE' },
      ];
    default:
      return [
        { label: 'LOCATION', value: 'ROME, ITALY' },
        { label: 'RESUME DOSSIER', value: 'PDF READY' },
        { label: 'STATUS', value: 'EXECUTIVE CONTACT' },
      ];
  }
}
