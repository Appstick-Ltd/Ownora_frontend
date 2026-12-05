import { useState } from 'react';
import { formatMoney } from '../lib/format';
import type { DashboardChartPoint } from '../lib/types';

interface ChartProps {
  points: DashboardChartPoint[];
  currency: string;
}

export function RevenueAreaChart({ points, currency }: ChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className="h-52 flex items-center justify-center text-xs text-slate-400">
        No revenue series available for this period.
      </div>
    );
  }

  const width = 560;
  const height = 190;
  const padX = 20;
  const padTop = 18;
  const padBottom = 26;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(1, ...points.map((p) => p.revenue));
  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? padX + plotW / 2
        : padX + (idx / (points.length - 1)) * plotW;
    const y = padTop + plotH - (p.revenue / maxVal) * plotH;
    return { x, y, point: p };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    coords.length === 1
      ? `M ${coords[0].x - 16} ${height - padBottom} L ${coords[0].x - 16} ${coords[0].y} L ${coords[0].x + 16} ${coords[0].y} L ${coords[0].x + 16} ${height - padBottom} Z`
      : `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${height - padBottom} L ${coords[0].x.toFixed(1)} ${height - padBottom} Z`;

  const active = hoverIdx !== null ? coords[hoverIdx] : coords[coords.length - 1];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>
          Selected:{' '}
          <strong className="text-slate-900">{active.point.label}</strong>
        </span>
        <span className="font-semibold text-blue-600 tabular-nums">
          {formatMoney(active.point.revenue, currency)}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-48 overflow-visible"
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="ownoraRevFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((ratio) => {
          const y = padTop + plotH * (1 - ratio);
          return (
            <line
              key={ratio}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#e2e8f0"
              strokeDasharray="4 4"
            />
          );
        })}

        <path d={areaPath} fill="url(#ownoraRevFill)" />
        <path
          d={linePath}
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {coords.map((c, idx) => {
          const isHovered = hoverIdx === idx;
          return (
            <g
              key={`${c.point.label}-${idx}`}
              onMouseEnter={() => setHoverIdx(idx)}
              className="cursor-pointer"
            >
              <rect
                x={c.x - plotW / (coords.length * 2)}
                y={0}
                width={plotW / Math.max(1, coords.length)}
                height={height}
                fill="transparent"
              />
              <circle
                cx={c.x}
                cy={c.y}
                r={isHovered ? 6 : 3.8}
                fill={isHovered ? '#1d4ed8' : '#2563eb'}
                stroke="#ffffff"
                strokeWidth="2"
              />
              <text
                x={c.x}
                y={height - 6}
                textAnchor="middle"
                className="fill-slate-400 text-[10px] font-medium"
              >
                {c.point.label.length > 8
                  ? c.point.label.slice(0, 7)
                  : c.point.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function DualBarChart({
  points,
  primaryLabel,
  secondaryLabel,
  mode,
}: {
  points: DashboardChartPoint[];
  primaryLabel: string;
  secondaryLabel?: string;
  mode: 'users' | 'inventory';
}) {
  if (points.length === 0) {
    return (
      <div className="h-52 flex items-center justify-center text-xs text-slate-400">
        No chart points available for this period.
      </div>
    );
  }

  const maxVal = Math.max(
    1,
    ...points.flatMap((p) =>
      mode === 'users' ? [p.users] : [p.purchases, p.assets],
    ),
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4 text-xs text-slate-600 px-1">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span
            className={`h-2.5 w-2.5 rounded-sm ${
              mode === 'users' ? 'bg-indigo-500' : 'bg-cyan-500'
            }`}
          />
          {primaryLabel}
        </span>
        {secondaryLabel ? (
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            {secondaryLabel}
          </span>
        ) : null}
      </div>

      <div className="h-44 flex items-end justify-between gap-2 pt-4 px-1">
        {points.map((p, idx) => {
          const val1 = mode === 'users' ? p.users : p.purchases;
          const val2 = mode === 'users' ? 0 : p.assets;
          const h1 = Math.max(6, Math.round((val1 / maxVal) * 100));
          const h2 = Math.max(6, Math.round((val2 / maxVal) * 100));

          return (
            <div
              key={`${p.label}-${idx}`}
              className="flex-1 min-w-0 flex flex-col items-center gap-1.5 h-full justify-end group"
              title={
                mode === 'users'
                  ? `${p.label}: ${val1} users`
                  : `${p.label}: ${val1} purchases, ${val2} assets`
              }
            >
              <div className="w-full flex-1 flex items-end justify-center gap-1">
                <div
                  className={`w-full max-w-5 rounded-t-md transition-all duration-300 ${
                    mode === 'users'
                      ? 'bg-indigo-500/85 group-hover:bg-indigo-600'
                      : 'bg-cyan-500/85 group-hover:bg-cyan-600'
                  }`}
                  style={{ height: `${val1 === 0 ? 4 : h1}%` }}
                />
                {mode === 'inventory' ? (
                  <div
                    className="w-full max-w-5 rounded-t-md bg-emerald-500/85 group-hover:bg-emerald-600 transition-all duration-300"
                    style={{ height: `${val2 === 0 ? 4 : h2}%` }}
                  />
                ) : null}
              </div>
              <span className="text-[10px] font-medium text-slate-400 truncate max-w-full">
                {p.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
