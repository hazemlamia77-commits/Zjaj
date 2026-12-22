import { useMemo, useState } from "react";
import {
  Calculator,
  Download,
  MousePointerClick,
  Ruler,
  Send,
  Target,
  TrendingUp,
} from "lucide-react";
import type { AnalyticsEvent, Lead } from "./types";
import { eventsToCsv, getCalculatorStats } from "./analytics";
import { downloadTextFile } from "./store";
import { GroupedBars, Panel, RankBars } from "./charts";

interface CalculatorAnalyticsProps {
  events: AnalyticsEvent[];
  leads: Lead[];
}

const RANGES = [
  { days: 7, label: "٧ أيام" },
  { days: 14, label: "١٤ يومًا" },
  { days: 30, label: "٣٠ يومًا" },
] as const;

function Kpi({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-panel/80 p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-steel">{label}</span>
        <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15 text-accent">
          {icon}
        </span>
      </div>
      <p className="mt-3 font-latin text-3xl font-bold text-paper">{value}</p>
      <p className="mt-1.5 text-xs leading-5 text-steel">{hint}</p>
    </div>
  );
}

/** قياس شامل لأداء حاسبات الموقع: قمع التحويل + توزيعات الاختيارات + اتجاه يومي */
export default function CalculatorAnalytics({ events, leads }: CalculatorAnalyticsProps) {
  const [range, setRange] = useState<number>(14);

  const stats = useMemo(
    () => getCalculatorStats(events, range, leads.map((l) => l.createdAt)),
    [events, range, leads],
  );

  const exportEvents = () => {
    const cutoff = Date.now() - range * 24 * 60 * 60 * 1000;
    const slice = events.filter((e) => e.at >= cutoff);
    downloadTextFile(
      `zjaj-calculator-events-${range}d.csv`,
      `\uFEFF${eventsToCsv(slice)}`,
      "text/csv",
    );
  };

  const maxFunnel = Math.max(...stats.funnel.map((f) => f.count), 1);

  return (
    <div className="space-y-6">
      {/* أدوات النطاق والتصدير */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="tablist" aria-label="النطاق الزمني للتحليلات">
          {RANGES.map((r) => (
            <button
              key={r.days}
              type="button"
              role="tab"
              aria-selected={range === r.days}
              onClick={() => setRange(r.days)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                range === r.days
                  ? "bg-accent font-bold text-[#07333f]"
                  : "border border-white/20 text-steel hover:border-accent hover:text-accent"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={exportEvents}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-paper transition hover:border-accent hover:text-accent"
        >
          <Download size={17} aria-hidden="true" />
          تصدير أحداث الحاسبة CSV
        </button>
      </div>

      {/* مؤشرات التحويل */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi icon={<MousePointerClick size={18} />} label="فتح الحاسبة" value={String(stats.views)} hint="زوار شاهدوا أداة حساب المساحة" />
        <Kpi icon={<Calculator size={18} />} label="إكمال الأبعاد" value={String(stats.dimensions)} hint="أدخلوا العرض والارتفاع وحُسبت المساحة" />
        <Kpi icon={<Ruler size={18} />} label="متوسط مساحة اللوح" value={stats.avgArea !== null ? `${stats.avgArea} م²` : "—"} hint="من الحسابات المكتملة في النطاق" />
        <Kpi icon={<Send size={18} />} label="طلبات مُرسلة عبر الموقع" value={String(stats.submitted)} hint="وصولًا من نموذج التواصل بعد الحاسبة وغيرها" />
        <Kpi icon={<Target size={18} />} label="معدل التحويل الكلي" value={`${stats.viewToSubmitPct}٪`} hint={`من فتح الحاسبة حتى إرسال الطلب — ومن إكمال الأبعاد: ${stats.dimensionToSubmitPct}٪`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* قمع التحويل */}
        <Panel
          title="قمع تحويل الحاسبة"
          subtitle="رحلة الزائر من فتح الأداة حتى إرسال الطلب — والنسبة المئوية المحققة في كل خطوة"
        >
          <ol className="space-y-3">
            {stats.funnel.map((step, i) => (
              <li key={step.label}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-semibold text-paper">{step.label}</span>
                  <span className="font-latin text-steel">
                    <span className="font-bold text-paper">{step.count}</span>
                    {i > 0 && <span className="mr-2 text-xs">({step.fromPrev}٪ من السابقة)</span>}
                  </span>
                </div>
                <div className="h-4 overflow-hidden rounded-lg bg-white/8" aria-hidden="true">
                  <div
                    className="h-full rounded-lg transition-all duration-700"
                    style={{
                      width: `${Math.max((step.count / maxFunnel) * 100, step.count > 0 ? 2.5 : 0)}%`,
                      background:
                        i === stats.funnel.length - 1
                          ? "linear-gradient(90deg,#34d399,#059669)"
                          : "linear-gradient(90deg,#79c9dd,#2b7d94)",
                    }}
                  />
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-5 flex items-start gap-2 rounded-xl bg-white/[0.04] px-4 py-3 text-sm leading-6 text-steel">
            <TrendingUp size={16} className="mt-1 shrink-0 text-accent" aria-hidden="true" />
            انخفاض كبير بين أي خطوتين يعني مشكلة في تلك الخطوة: راجع صياغة الحقول أو وضوح زر المتابعة في الموقع.
          </p>
        </Panel>

        {/* الاتجاه اليومي */}
        <Panel
          title="النشاط اليومي"
          subtitle="فتح الحاسبة مقابل الطلبات المُرسلة فعليًا"
        >
          <GroupedBars
            labels={stats.daily.map((d) => d.label)}
            seriesA={stats.daily.map((d) => d.views)}
            seriesB={stats.daily.map((d) => d.submitted)}
            nameA="فتح الحاسبة"
            nameB="طلب مُرسل"
          />
          <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-white/[0.04] px-2 py-3">
              <dd className="font-latin text-lg font-bold text-paper">{stats.guideSelections}</dd>
              <dt className="mt-0.5 text-[11px] text-steel">اختيار سماكة في «دليل السماكات»</dt>
            </div>
            <div className="rounded-xl bg-white/[0.04] px-2 py-3">
              <dd className="font-latin text-lg font-bold text-paper">{stats.continues}</dd>
              <dt className="mt-0.5 text-[11px] text-steel">متابعة من الحاسبة إلى النموذج</dt>
            </div>
            <div className="rounded-xl bg-white/[0.04] px-2 py-3">
              <dd className="font-latin text-lg font-bold text-paper">{stats.started}</dd>
              <dt className="mt-0.5 text-[11px] text-steel">بدء استخدام فعلي للحاسبة</dt>
            </div>
          </dl>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="السماكات الأكثر اختيارًا" subtitle="من أحداث الحاسبة ودليل السماكات">
          <RankBars items={stats.thicknessCounts} />
        </Panel>
        <Panel title="تشطيبات الزجاج المطلوبة" subtitle="شفاف / ساتان / ملوّن كما اختارها الزوار">
          <RankBars items={stats.finishCounts} />
        </Panel>
        <Panel title="الخدمات الأكثر طلبًا عبر الحاسبة" subtitle="من المتابعات والطلبات المرسلة">
          <RankBars items={stats.serviceCounts} />
        </Panel>
      </div>

      <p className="text-center text-sm leading-7 text-steel">
        تُسجّل هذه القياسات تلقائيًا داخل متصفح كل زائر (حاسبة عرض السعر + دليل السماكات + نموذج التواصل) —
        وعند ربط الموقع لاحقًا بخادم مركزي ستُجمع من كل الأجهزة في مكان واحد دون تغيير أي حساب هنا.
      </p>
    </div>
  );
}
