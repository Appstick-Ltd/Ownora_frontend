'use client';

import { useState } from 'react';
import type { DashboardChartPoint } from '../lib/types';

interface ActivityChartProps {
  points: DashboardChartPoint[];
}

export function ActivityAreaChart({ points }: ActivityChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs font-medium text-slate-400">
        No activity series available for this period.
      </div>
    );
  }

  const width = 620;
  const height = 210;
  const padLeft = 48;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(1, ...points.map((p) => p.purchases));
  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (points.length - 1)) * plotW;
    const y = padTop + plotH - (p.purchases / maxVal) * plotH;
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
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200/70 px-3.5 py-2 text-xs">
        <span className="text-slate-500 font-medium">
          Period:{' '}
          <strong className="text-slate-950">{active.point.label}</strong>
        </span>
        <span className="font-extrabold text-blue-600 tabular-nums">
          {active.point.purchases.toLocaleString()} purchases &bull;{' '}
          {active.point.assets.toLocaleString()} assets
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-52 overflow-visible"
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="ownoraActivityFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#0162FD" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#11B5E3" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((ratio) => {
          const y = padTop + plotH * (1 - ratio);
          const tickVal = Math.round(maxVal * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="#e2e8f0"
                strokeDasharray="4 4"
              />
              <text
                x={padLeft - 8}
                y={y + 3}
                textAnchor="end"
                className="fill-slate-400 text-[10px] font-medium tabular-nums"
              >
                {tickVal >= 1000
                  ? `${(tickVal / 1000).toFixed(1)}k`
                  : tickVal}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#ownoraActivityFill)" />
        <path
          d={linePath}
          fill="none"
          stroke="#0162FD"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {hoverIdx !== null ? (
          <line
            x1={active.x}
            x2={active.x}
            y1={padTop}
            y2={height - padBottom}
            stroke="#94a3b8"
            strokeDasharray="3 3"
          />
        ) : null}

        {coords.map((c, idx) => {
          const isHovered = hoverIdx === idx;
          return (
            <g
              key={`${c.point.label}-${idx}`}
              onMouseEnter={() => setHoverIdx(idx)}
              className="cursor-pointer"
            >
              <rect
                x={c.x - plotW / Math.max(2, coords.length * 2)}
                y={0}
                width={plotW / Math.max(1, coords.length)}
                height={height}
                fill="transparent"
              />
              <circle
                cx={c.x}
                cy={c.y}
                r={isHovered ? 6 : 3.8}
                fill={isHovered ? '#0162FD' : '#2563eb'}
                stroke="#ffffff"
                strokeWidth="2.2"
              />
              <text
                x={c.x}
                y={height - 6}
                textAnchor="middle"
                className={`text-[10px] font-semibold ${
                  isHovered ? 'fill-slate-900' : 'fill-slate-400'
                }`}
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
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className="h-52 flex items-center justify-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs font-medium text-slate-400">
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

  const activePoint =
    hoverIdx !== null ? points[hoverIdx] : points[points.length - 1];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200/70 px-3.5 py-2 text-xs">
        <div className="flex items-center gap-4 text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span
              className={`h-2.5 w-2.5 rounded-sm ${
                mode === 'users' ? 'bg-indigo-500' : 'bg-blue-600'
              }`}
            />
            {primaryLabel}
          </span>
          {secondaryLabel ? (
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
              {secondaryLabel}
            </span>
          ) : null}
        </div>

        <span className="font-bold text-slate-800 tabular-nums">
          {activePoint.label}:{' '}
          {mode === 'users'
            ? `${activePoint.users} signups`
            : `${activePoint.purchases} / ${activePoint.assets}`}
        </span>
      </div>

      <div
        className="relative h-48 flex items-end justify-between gap-2 pt-5 px-1"
        onMouseLeave={() => setHoverIdx(null)}
      >
        {/* Reference lines */}
        <div className="pointer-events-none absolute inset-x-0 top-5 bottom-6 flex flex-col justify-between">
          {[0, 1, 2].map((line) => (
            <div key={line} className="w-full border-t border-dashed border-slate-200/80" />
          ))}
        </div>

        {points.map((p, idx) => {
          const val1 = mode === 'users' ? p.users : p.purchases;
          const val2 = mode === 'users' ? 0 : p.assets;
          const h1 = Math.max(5, Math.round((val1 / maxVal) * 100));
          const h2 = Math.max(5, Math.round((val2 / maxVal) * 100));
          const isHovered = hoverIdx === idx;

          return (
            <div
              key={`${p.label}-${idx}`}
              onMouseEnter={() => setHoverIdx(idx)}
              className={`relative z-10 flex-1 min-w-0 flex flex-col items-center gap-1.5 h-full justify-end rounded-xl px-1 transition-colors cursor-pointer ${
                isHovered ? 'bg-slate-100/70' : ''
              }`}
            >
              <div className="w-full flex-1 flex items-end justify-center gap-1 pt-2">
                <div
                  className={`w-full max-w-5 rounded-t-md transition-all duration-300 ${
                    mode === 'users'
                      ? isHovered
                        ? 'bg-indigo-600'
                        : 'bg-indigo-500/85'
                      : isHovered
                        ? 'bg-blue-700'
                        : 'bg-blue-600/85'
                  }`}
                  style={{ height: `${val1 === 0 ? 4 : h1}%` }}
                />
                {mode === 'inventory' ? (
                  <div
                    className={`w-full max-w-5 rounded-t-md transition-all duration-300 ${
                      isHovered ? 'bg-emerald-600' : 'bg-emerald-500/85'
                    }`}
                    style={{ height: `${val2 === 0 ? 4 : h2}%` }}
                  />
                ) : null}
              </div>
              <span
                className={`text-[10px] font-semibold truncate max-w-full ${
                  isHovered ? 'text-slate-950' : 'text-slate-400'
                }`}
              >
                {p.label.length > 6 ? p.label.slice(0, 6) : p.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface WarrantyDonutProps {
  activeCount: number;
  soonCount: number;
  expiredCount: number;
}

export function WarrantyDonutChart({
  activeCount,
  soonCount,
  expiredCount,
}: WarrantyDonutProps) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const total = activeCount + soonCount + expiredCount;
  const safeTotal = Math.max(1, total);
  const radius = 62;
  const cx = 86;
  const cy = 86;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    {
      key: 'active',
      label: 'Active Warranties',
      count: activeCount,
      color: '#10b981',
      dot: 'bg-emerald-500',
      text: 'text-emerald-700',
    },
    {
      key: 'soon',
      label: 'Expiring Soon',
      count: soonCount,
      color: '#f59e0b',
      dot: 'bg-amber-500',
      text: 'text-amber-700',
    },
    {
      key: 'expired',
      label: 'Expired',
      count: expiredCount,
      color: '#ef4444',
      dot: 'bg-red-500',
      text: 'text-red-700',
    },
  ];

  let offset = 0;
  const slices = segments.map((seg) => {
    const ratio = total > 0 ? seg.count / safeTotal : 0;
    const length = ratio * circumference;
    const currentOffset = offset;
    offset += length;
    return {
      ...seg,
      pct: total > 0 ? Math.round(ratio * 100) : 0,
      length,
      offset: currentOffset,
    };
  });

  const hovered = hoveredKey
    ? slices.find((s) => s.key === hoveredKey)
    : null;

  return (
    <div className="space-y-5">
      <div className="relative flex items-center justify-center">
        <svg width="172" height="172" viewBox="0 0 172 172">
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="transparent"
            stroke="#f1f5f9"
            strokeWidth="22"
          />

          {slices.map((slice) => {
            if (slice.count === 0) return null;
            const isHovered = hoveredKey === slice.key;
            return (
              <circle
                key={slice.key}
                cx={cx}
                cy={cy}
                r={radius}
                fill="transparent"
                stroke={slice.color}
                strokeWidth={isHovered ? 26 : 22}
                strokeDasharray={`${slice.length} ${circumference - slice.length}`}
                strokeDashoffset={-slice.offset}
                transform={`rotate(-90 ${cx} ${cy})`}
                onMouseEnter={() => setHoveredKey(slice.key)}
                onMouseLeave={() => setHoveredKey(null)}
                className="cursor-pointer transition-all duration-200"
                style={{
                  opacity: hoveredKey && !isHovered ? 0.45 : 1,
                }}
              />
            );
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <span className="text-2xl font-black text-slate-950 tabular-nums leading-none">
            {hovered ? hovered.count.toLocaleString() : total.toLocaleString()}
          </span>
          <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {hovered ? `${hovered.pct}% ${hovered.key}` : 'Total Policies'}
          </span>
        </div>
      </div>

      <div className="space-y-2.5">
        {slices.map((slice) => (
          <div
            key={slice.key}
            onMouseEnter={() => setHoveredKey(slice.key)}
            onMouseLeave={() => setHoveredKey(null)}
            className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs hover:border-slate-200 transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
              <span className={`h-2.5 w-2.5 rounded-full ${slice.dot}`} />
              {slice.label}
            </span>
            <span className="tabular-nums font-bold text-slate-950">
              {slice.count}{' '}
              <span className={`font-semibold ${slice.text}`}>
                ({slice.pct}%)
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
