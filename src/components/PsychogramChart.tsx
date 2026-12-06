import { SUBTESTS } from '../data/nstData';
import { SubtestId } from '../types/nst';

interface PsychogramChartProps {
  scores: Record<SubtestId, number>;
  compact?: boolean;
}

export function PsychogramChart({ scores, compact = false }: PsychogramChartProps) {
  const width = 680;
  const height = compact ? 250 : 320;
  const padLeft = 44;
  const padRight = 24;
  const padTop = 28;
  const padBottom = 64;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const stepX = plotW / (SUBTESTS.length - 1);

  const yForScore = (val: number) => padTop + plotH - (val / 8) * plotH;
  const normY = yForScore(6);

  const points = SUBTESTS.map((sub, idx) => {
    const score = scores[sub.id] ?? 0;
    return {
      x: padLeft + idx * stepX,
      y: yForScore(score),
      score,
      sub,
    };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints = `${points[0].x},${yForScore(0)} ${polylinePoints} ${points[points.length - 1].x},${yForScore(0)}`;

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto min-w-[540px] select-none"
        role="img"
        aria-label="Grafik Psikogram 10 Subtes NST"
      >
        <defs>
          <linearGradient id="nstAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f766e" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0f766e" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Optimal maturity zone (score 6 to 8) */}
        <rect
          x={padLeft}
          y={padTop}
          width={plotW}
          height={normY - padTop}
          fill="#f0fdfa"
        />

        {/* Horizontal grid lines (0..8) */}
        {[0, 2, 4, 6, 8].map((tick) => {
          const y = yForScore(tick);
          const isNorm = tick === 6;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={isNorm ? '#0d9488' : '#e2e8f0'}
                strokeWidth={isNorm ? 1.5 : 1}
                strokeDasharray={isNorm ? '5 4' : undefined}
              />
              <text
                x={padLeft - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-500 text-[11px] font-mono tabular-nums"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Norm label */}
        <text
          x={width - padRight}
          y={normY - 6}
          textAnchor="end"
          className="fill-teal-700 text-[10px] font-medium"
        >
          Batas Matang (≥ 6)
        </text>

        {/* Vertical guide lines */}
        {points.map((p) => (
          <line
            key={p.sub.id}
            x1={p.x}
            y1={padTop}
            x2={p.x}
            y2={yForScore(0)}
            stroke="#f1f5f9"
            strokeWidth={1}
          />
        ))}

        {/* Area & Profile line */}
        <polygon points={areaPoints} fill="url(#nstAreaGrad)" />
        <polyline
          fill="none"
          stroke="#0f766e"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          points={polylinePoints}
        />

        {/* Data points + labels */}
        {points.map((p) => {
          const isLow = p.score < 5;
          const isMid = p.score === 5;
          const pointColor = isLow ? '#dc2626' : isMid ? '#d97706' : '#0f766e';

          return (
            <g key={p.sub.id}>
              <circle
                cx={p.x}
                cy={p.y}
                r={5.5}
                fill="#ffffff"
                stroke={pointColor}
                strokeWidth={2.5}
              />
              <text
                x={p.x}
                y={p.y - 11}
                textAnchor="middle"
                className="text-[11px] font-mono font-semibold tabular-nums"
                fill={pointColor}
              >
                {p.score}
              </text>
              <text
                x={p.x}
                y={yForScore(0) + 18}
                textAnchor="middle"
                className="fill-slate-700 text-[10.5px] font-medium"
              >
                {p.sub.number}. {p.sub.shortName}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
