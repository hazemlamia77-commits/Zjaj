import type { ReactNode } from "react";
import type { CountItem } from "./analytics";

/** رسوم بيانية SVG/CSS خفيفة بدون مكتبات خارجية — مناسبة للوحة التحكم */

interface BarSeries {
  label: string;
  value: number;
  color?: string;
}

export function BarChart({
  data,
  height = 180,
  ariaLabel,
}: {
  data: BarSeries[];
  height?: number;
  ariaLabel: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div role="img" aria-label={ariaLabel}>
      <div className="flex items-end gap-2" style={{ height }} dir="ltr">
        {data.map((d, i) => (
          <div key={`${d.label}-${i}`} className="group flex flex-1 flex-col items-center justify-end gap-1.5">
            <span className="font-latin text-xs font-semibold text-paper opacity-0 transition group-hover:opacity-100">
              {d.value}
            </span>
            <div
              title={`${d.label}: ${d.value}`}
              className="w-full max-w-10 rounded-t-md transition-all duration-500"
              style={{
                height: `${Math.max((d.value / max) * 100, d.value > 0 ? 4 : 1.5)}%`,
                minHeight: d.value > 0 ? 6 : 2,
                background: d.color ?? "linear-gradient(180deg,#79c9dd,#2b7d94)",
                opacity: d.value > 0 ? 1 : 0.25,
              }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 overflow-hidden" dir="ltr">
        {data.map((d, i) => (
          <div key={`lbl-${i}`} className="flex-1 truncate text-center text-[10px] text-steel" title={d.label}>
            {d.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export function GroupedBars({
  labels,
  seriesA,
  seriesB,
  nameA,
  nameB,
}: {
  labels: string[];
  seriesA: number[];
  seriesB: number[];
  nameA: string;
  nameB: string;
}) {
  const max = Math.max(...seriesA, ...seriesB, 1);
  return (
    <div role="img" aria-label={`${nameA} مقابل ${nameB} يوميًا`}>
      <div className="mb-3 flex items-center gap-5 text-xs text-steel">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-accent" aria-hidden="true" />
          {nameA}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" aria-hidden="true" />
          {nameB}
        </span>
      </div>
      <div className="flex h-44 items-end gap-2" dir="ltr">
        {labels.map((label, i) => (
          <div key={label + i} className="flex flex-1 items-end justify-center gap-1" title={`${label} — ${nameA}: ${seriesA[i]}، ${nameB}: ${seriesB[i]}`}>
            <div
              className="w-full max-w-5 rounded-t bg-accent transition-all duration-500"
              style={{ height: `${Math.max((seriesA[i] / max) * 100, seriesA[i] > 0 ? 4 : 1)}%`, minHeight: 3 }}
            />
            <div
              className="w-full max-w-5 rounded-t bg-emerald-400 transition-all duration-500"
              style={{ height: `${Math.max((seriesB[i] / max) * 100, seriesB[i] > 0 ? 4 : 1)}%`, minHeight: 3 }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 overflow-hidden" dir="ltr">
        {labels.map((label, i) => (
          <div key={`gl-${i}`} className="flex-1 truncate text-center text-[10px] text-steel" title={label}>
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

const DONUT_COLORS = ["#38bdf8", "#a78bfa", "#fbbf24", "#22d3ee", "#fb923c", "#34d399", "#fb7185"];

export function Donut({
  items,
  size = 170,
}: {
  items: Array<{ label: string; count: number }>;
  size?: number;
}) {
  const total = items.reduce((a, b) => a + b.count, 0);
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`توزيع الحالات: ${items.map((i) => `${i.label} ${i.count}`).join("، ")}`}>
        <svg width={size} height={size} viewBox="0 0 170 170" className="-rotate-90">
          <circle cx="85" cy="85" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="20" />
          {total > 0 &&
            items
              .filter((i) => i.count > 0)
              .map((item) => {
                const frac = item.count / total;
                const dash = frac * circumference;
                const el = (
                  <circle
                    key={item.label}
                    cx="85"
                    cy="85"
                    r={radius}
                    fill="none"
                    stroke={DONUT_COLORS[items.indexOf(item) % DONUT_COLORS.length]}
                    strokeWidth="20"
                    strokeDasharray={`${Math.max(dash - 2, 0)} ${circumference - dash + 2}`}
                    strokeDashoffset={-offset}
                  />
                );
                offset += dash;
                return el;
              })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-latin text-3xl font-bold text-paper">{total}</span>
          <span className="text-xs text-steel">عميل محتمل</span>
        </div>
      </div>
      <ul className="min-w-44 flex-1 space-y-2">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-[#c3d2d9]">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }}
              />
              {item.label}
            </span>
            <span className="font-latin font-semibold text-paper">
              {item.count}
              <span className="mr-1 text-xs text-steel">
                ({total ? Math.round((item.count / total) * 100) : 0}٪)
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RankBars({ items, unit = "" }: { items: CountItem[]; unit?: string }) {
  const max = Math.max(...items.map((i) => i.count), 1);
  if (items.length === 0) {
    return <p className="py-6 text-center text-sm text-steel">لا توجد بيانات بعد في هذا النطاق</p>;
  }
  return (
    <ul className="space-y-3.5">
      {items.map((item) => (
        <li key={item.label}>
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <span className="font-medium text-[#d7e5ea]">{item.label}</span>
            <span className="font-latin text-steel">
              {item.count} <span className="text-xs">({item.pct}٪)</span>
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/8" aria-hidden="true">
            <div
              className="h-full rounded-full bg-gradient-to-l from-accent to-accent-deep transition-all duration-700"
              style={{ width: `${Math.max((item.count / max) * 100, 3)}%` }}
            />
          </div>
          {unit && <span className="sr-only">{unit}</span>}
        </li>
      ))}
    </ul>
  );
}

export function Panel({
  title,
  subtitle,
  children,
  action,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-panel/80 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.25)]">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-paper">{title}</h3>
          {subtitle && <p className="mt-1 text-sm text-steel">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
