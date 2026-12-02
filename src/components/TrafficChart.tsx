import { useState } from 'react';
import { TRAFFIC_SERIES } from '@/data/mock';

type TimeRange = keyof typeof TRAFFIC_SERIES;

const TIME_LABELS: Record<TimeRange, string[]> = {
  '1H': ['23:00', '23:15', '23:30', '23:45', '23:55'],
  '24H': ['00:00', '06:00', '12:00', '18:00', '23:55'],
  '7D': ['周四', '周五', '周六', '周日', '今天'],
};

export default function TrafficChart() {
  const [range, setRange] = useState<TimeRange>('24H');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const series = TRAFFIC_SERIES[range];
  const width = 640;
  const height = 180;
  const padX = 8;
  const padY = 14;
  const maxVal = 100;

  const points = series.map((value, idx) => {
    const x = padX + (idx / (series.length - 1)) * (width - padX * 2);
    const y = height - padY - (value / maxVal) * (height - padY * 2);
    return { x, y, value };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${
    height - padY
  } L ${points[0].x.toFixed(1)} ${height - padY} Z`;

  const activePoint =
    hoveredIndex !== null ? points[hoveredIndex] : points[points.length - 1];

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/40">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              控制面吞吐与配置同步负载
            </h2>
            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              99.98% SLA
            </span>
          </div>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            当前采样点：
            <span className="ml-1 font-mono font-medium text-zinc-900 dark:text-zinc-100">
              {Math.round(activePoint.value * 420).toLocaleString()} req/s
            </span>
            <span className="mx-2 text-zinc-300 dark:text-zinc-700">|</span>
            P99 延迟{' '}
            <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">
              {Math.max(12, Math.round(48 - activePoint.value * 0.25))} ms
            </span>
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-950">
          {(['1H', '24H', '7D'] as TimeRange[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setRange(item);
                setHoveredIndex(null);
              }}
              className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                range === item
                  ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-48 w-full overflow-visible"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <defs>
            <linearGradient id="noahTrafficFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padY + ratio * (height - padY * 2);
            return (
              <line
                key={ratio}
                x1={padX}
                x2={width - padX}
                y1={y}
                y2={y}
                className="stroke-zinc-200/80 dark:stroke-zinc-800/80"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
            );
          })}

          <path d={areaPath} fill="url(#noahTrafficFill)" />
          <path
            d={linePath}
            fill="none"
            className="stroke-blue-600 dark:stroke-blue-400"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {points.map((pt, idx) => {
            const isActive =
              hoveredIndex === idx || (hoveredIndex === null && idx === points.length - 1);
            return (
              <g key={idx}>
                <rect
                  x={pt.x - 18}
                  y={0}
                  width={36}
                  height={height}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoveredIndex(idx)}
                />
                {isActive && (
                  <>
                    <line
                      x1={pt.x}
                      x2={pt.x}
                      y1={padY}
                      y2={height - padY}
                      className="stroke-blue-500/40"
                      strokeDasharray="2 3"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="4.5"
                      className="fill-white stroke-blue-600 dark:fill-zinc-950 dark:stroke-blue-400"
                      strokeWidth="2"
                    />
                  </>
                )}
              </g>
            );
          })}
        </svg>

        <div className="mt-2 flex items-center justify-between px-1 font-mono text-[11px] text-zinc-400">
          {TIME_LABELS[range].map((lbl) => (
            <span key={lbl}>{lbl}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
