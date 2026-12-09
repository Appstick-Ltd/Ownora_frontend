'use client';

import { useEffect, useRef, useState } from 'react';
import type { DashboardChartPoint } from '../lib/types';

interface ActivityChartProps {
  points: DashboardChartPoint[];
}

/** Monotone cubic path through points (no overshoot, like d3 curveMonotoneX). */
function monotonePath(pts: { x: number; y: number }[]): string {
  const n = pts.length;
  if (n === 0) return '';
  if (n === 1) return `M ${pts[0].x} ${pts[0].y}`;
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1].x - pts[i].x);
    m.push((pts[i + 1].y - pts[i].y) / (pts[i + 1].x - pts[i].x || 1));
  }
  const t: number[] = [m[0]];
  for (let i = 1; i < n - 1; i++) {
    t.push(m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2);
  }
  t.push(m[n - 2]);
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
      continue;
    }
    const a = t[i] / m[i];
    const b = t[i + 1] / m[i];
    const h = Math.hypot(a, b);
    if (h > 3) {
      t[i] = (3 * a * m[i]) / h;
      t[i + 1] = (3 * b * m[i]) / h;
    }
  }
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const c1x = pts[i].x + dx[i] / 3;
    const c1y = pts[i].y + (t[i] * dx[i]) / 3;
    const c2x = pts[i + 1].x - dx[i] / 3;
    const c2y = pts[i + 1].y - (t[i + 1] * dx[i]) / 3;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${pts[i + 1].x.toFixed(1)} ${pts[i + 1].y.toFixed(1)}`;
  }
  return d;
}

function niceCeil(max: number, intervals: number) {
  const raw = Math.max(1, max) / intervals;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const frac = raw / pow;
  const step = (frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 5 ? 5 : 10) * pow;
  return { step: Math.max(1, Math.ceil(step)), intervals };
}

export function ActivityAreaChart({ points }: ActivityChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [points.length]);

  if (points.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs font-medium text-slate-400">
        No activity series available for this period.
      </div>
    );
  }

  const height = 280;
  const padLeft = 40;
  const padRight = 28;
  const padTop = 16;
  const padBottom = 30;
  const w = Math.max(width, 240);
  const plotW = w - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const peak = Math.max(1, ...points.map((p) => p.purchases));
  const { step, intervals } = niceCeil(peak, 4);
  const maxVal = step * intervals;

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (points.length - 1)) * plotW;
    const y = padTop + plotH - (p.purchases / maxVal) * plotH;
    return { x, y, point: p };
  });

  const baseY = padTop + plotH;
  const linePath = monotonePath(coords);
  const areaPath =
    coords.length === 1
      ? ''
      : `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baseY} L ${coords[0].x.toFixed(1)} ${baseY} Z`;

  const labelEvery = Math.max(1, Math.ceil(points.length / Math.max(2, Math.floor(plotW / 64))));
  const hovered = hoverIdx !== null ? coords[hoverIdx] : null;

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    if (points.length === 1) return setHoverIdx(0);
    const ratio = (px - padLeft) / plotW;
    const idx = Math.round(ratio * (points.length - 1));
    setHoverIdx(Math.min(points.length - 1, Math.max(0, idx)));
  };

  const tipLeft = hovered ? Math.min(Math.max(hovered.x, 80), w - 80) : 0;

  return (
    <div ref={wrapRef} className="relative w-full min-w-0 overflow-hidden">
      {width > 0 ? (
        <>
          <svg
            width="100%"
            height={height}
            viewBox={`0 0 ${w} ${height}`}
            className="block max-w-full"
            onMouseMove={onMove}
            onMouseLeave={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id="ownoraActivityFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#0162FD" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#0162FD" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="ownoraActivityLine" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#0162FD" />
                <stop offset="100%" stopColor="#11B5E3" />
              </linearGradient>
            </defs>

            {Array.from({ length: intervals + 1 }, (_, i) => i).map((i) => {
              const y = padTop + plotH - (i / intervals) * plotH;
              const tickVal = step * i;
              return (
                <g key={i}>
                  <line
                    x1={padLeft}
                    x2={w - padRight}
                    y1={y}
                    y2={y}
                    stroke={i === 0 ? '#cbd5e1' : '#eef2f7'}
                  />
                  <text
                    x={padLeft - 10}
                    y={y + 3.5}
                    textAnchor="end"
                    className="fill-slate-400 text-[11px] font-medium tabular-nums"
                  >
                    {tickVal >= 1000 ? `${(tickVal / 1000).toFixed(1)}k` : tickVal}
                  </text>
                </g>
              );
            })}

            {areaPath ? <path d={areaPath} fill="url(#ownoraActivityFill)" /> : null}
            <path
              d={linePath}
              fill="none"
              stroke="url(#ownoraActivityLine)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {hovered ? (
              <line
                x1={hovered.x}
                x2={hovered.x}
                y1={padTop}
                y2={baseY}
                stroke="#94a3b8"
                strokeDasharray="4 4"
              />
            ) : null}

            {coords.map((c, idx) => {
              const showLabel = idx % labelEvery === 0;
              const isHovered = hoverIdx === idx;
              return (
                <g key={`${c.point.label}-${idx}`}>
                  {isHovered || points.length === 1 ? (
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r={5.5}
                      fill="#0162FD"
                      stroke="#ffffff"
                      strokeWidth="2.5"
                    />
                  ) : null}
                  {showLabel ? (
                    <text
                      x={c.x}
                      y={height - 8}
                      textAnchor={
                        idx === coords.length - 1 && coords.length > 1
                          ? 'end'
                          : idx === 0 && coords.length > 1
                            ? 'start'
                            : 'middle'
                      }
                      className={`text-[11px] font-medium ${
                        isHovered ? 'fill-slate-900' : 'fill-slate-400'
                      }`}
                    >
                      {c.point.label}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </svg>

          {hovered ? (
            <div
              className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-xl bg-slate-950 px-3 py-2 text-xs text-white shadow-lg"
              style={{ left: tipLeft, top: Math.max(0, hovered.y - 64) }}
            >
              <p className="font-semibold text-slate-300">{hovered.point.label}</p>
              <p className="mt-0.5 font-extrabold tabular-nums">
                {hovered.point.purchases.toLocaleString()} purchases
              </p>
              <p className="text-[11px] text-slate-400 tabular-nums">
                {hovered.point.assets.toLocaleString()} assets
              </p>
            </div>
          ) : null}
        </>
      ) : (
        <div style={{ height }} />
      )}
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
