import type { AnalyticsEvent } from "./types";

/**
 * حسابات أداء الحاسبات:
 *  - حاسبة طلب عرض السعر (الفتح ← البدء ← إكمال الأبعاد ← المتابعة ← الإرسال)
 *  - دليل سماكات الزجاج التفاعلي
 * كل الدوال نقية وتعتمد على الأحداث المسجلة فقط.
 */

export interface FunnelStep {
  label: string;
  count: number;
  /** النسبة من الخطوة السابقة (٪) */
  fromPrev: number;
}

export interface CountItem {
  label: string;
  count: number;
  pct: number;
}

export interface DailyPoint {
  label: string;
  views: number;
  submitted: number;
  leads: number;
}

export interface CalculatorStats {
  views: number;
  started: number;
  dimensions: number;
  continues: number;
  submitted: number;
  guideSelections: number;
  /** تحويل الزائر الفاتح للحاسبة إلى مرسل فعلي (٪) */
  viewToSubmitPct: number;
  /** تحويل من أكمل الحساب بالمتابعة (٪) */
  dimensionToSubmitPct: number;
  funnel: FunnelStep[];
  thicknessCounts: CountItem[];
  finishCounts: CountItem[];
  serviceCounts: CountItem[];
  avgArea: number | null;
  daily: DailyPoint[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

function pct(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.round((part / whole) * 1000) / 10;
}

function countBy<T>(
  items: T[],
  getLabel: (item: T) => string | undefined,
): CountItem[] {
  const map = new Map<string, number>();
  for (const item of items) {
    const label = getLabel(item);
    if (!label) continue;
    map.set(label, (map.get(label) ?? 0) + 1);
  }
  const total = Array.from(map.values()).reduce((a, b) => a + b, 0);
  return Array.from(map.entries())
    .map(([label, count]) => ({ label, count, pct: pct(count, total) }))
    .sort((a, b) => b.count - a.count);
}

export function getCalculatorStats(
  allEvents: AnalyticsEvent[],
  rangeDays: number,
  leadCreatedAts: number[] = [],
): CalculatorStats {
  const now = Date.now();
  const cutoff = now - rangeDays * DAY_MS;
  const events = allEvents.filter((e) => e.at >= cutoff);

  const count = (type: AnalyticsEvent["type"]) =>
    events.filter((e) => e.type === type).length;

  const views = count("calc_view");
  const started = count("calc_started");
  const dimensions = count("calc_dimension_complete");
  const continues = count("calc_continue");
  const submitted = count("lead_submitted");
  const guideSelections = count("guide_thickness");

  const funnelDefs: Array<{ label: string; count: number }> = [
    { label: "فتح الحاسبة", count: views },
    { label: "بدء الاستخدام", count: started },
    { label: "إكمال الأبعاد وحساب المساحة", count: dimensions },
    { label: "المتابعة إلى نموذج الطلب", count: continues },
    { label: "إرسال الطلب فعليًا", count: submitted },
  ];
  const funnel: FunnelStep[] = funnelDefs.map((step, i) => ({
    ...step,
    fromPrev: i === 0 ? 100 : pct(step.count, funnelDefs[i - 1].count),
  }));

  // توزيعات الاختيارات من أحداث الحاسبة المزودة ببيانات وصفية
  const enriched = events.filter(
    (e) =>
      e.type === "calc_dimension_complete" ||
      e.type === "calc_continue" ||
      e.type === "lead_submitted" ||
      e.type === "calc_thickness" ||
      e.type === "calc_finish",
  );

  const thicknessCounts = countBy(enriched, (e) =>
    e.meta?.thickness ? `${e.meta.thickness} مم` : undefined,
  );
  const finishCounts = countBy(enriched, (e) => e.meta?.finish);
  const serviceCounts = countBy(
    events.filter((e) => e.type === "calc_continue" || e.type === "lead_submitted"),
    (e) => e.meta?.service,
  );

  const areas = enriched
    .map((e) => e.meta?.area)
    .filter((a): a is number => typeof a === "number" && a > 0);
  const avgArea = areas.length
    ? Math.round((areas.reduce((a, b) => a + b, 0) / areas.length) * 100) / 100
    : null;

  const daily: DailyPoint[] = [];
  for (let d = rangeDays - 1; d >= 0; d--) {
    const dayStart = new Date(now - d * DAY_MS);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = dayStart.getTime() + DAY_MS;
    const inDay = (at: number) => at >= dayStart.getTime() && at < dayEnd;
    daily.push({
      label: dayStart.toLocaleDateString("ar", { day: "numeric", month: "short" }),
      views: events.filter((e) => e.type === "calc_view" && inDay(e.at)).length,
      submitted: events.filter((e) => e.type === "lead_submitted" && inDay(e.at)).length,
      leads: leadCreatedAts.filter(inDay).length,
    });
  }

  return {
    views,
    started,
    dimensions,
    continues,
    submitted,
    guideSelections,
    viewToSubmitPct: pct(submitted, views),
    dimensionToSubmitPct: pct(submitted, dimensions),
    funnel,
    thicknessCounts,
    finishCounts,
    serviceCounts,
    avgArea,
    daily,
  };
}

/** توزيع أحداث اليوم الواحد للرسم البياني الصغير */
export function eventsToCsv(events: AnalyticsEvent[]): string {
  const header = ["التاريخ والوقت", "نوع الحدث", "السماكة (مم)", "التشطيب", "الخدمة", "المساحة (م²)", "تجريبي؟"];
  const rows = events.map((e) => [
    new Date(e.at).toLocaleString("ar"),
    e.type,
    e.meta?.thickness ?? "",
    e.meta?.finish ?? "",
    e.meta?.service ?? "",
    e.meta?.area ?? "",
    e.demo ? "نعم" : "لا",
  ]);
  const esc = (v: string | number) => {
    const t = String(v);
    return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  return [header, ...rows].map((r) => r.map(esc).join(",")).join("\n");
}
