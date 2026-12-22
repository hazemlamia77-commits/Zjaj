import { useMemo } from "react";
import {
  Calculator,
  CheckCircle2,
  Clock3,
  MessageCircle,
  Percent,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import type { AnalyticsEvent, Lead } from "./types";
import { getCalculatorStats } from "./analytics";
import { BarChart, Donut, Panel, RankBars } from "./charts";
import { phoneToWhatsApp } from "./store";
import { SERVICES } from "../data/content";

interface DashboardProps {
  leads: Lead[];
  events: AnalyticsEvent[];
  onGoCalculator: () => void;
  onOpenLead: (lead: Lead) => void;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function Kpi({
  icon,
  label,
  value,
  hint,
  accent = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-panel/80 p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-steel">{label}</span>
        <span
          aria-hidden="true"
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
            accent ? "bg-accent/20 text-accent" : "bg-white/6 text-steel"
          }`}
        >
          {icon}
        </span>
      </div>
      <p className="mt-3 font-latin text-3xl font-bold text-paper">{value}</p>
      {hint && <p className="mt-1.5 text-xs leading-5 text-steel">{hint}</p>}
    </div>
  );
}

export default function Dashboard({ leads, events, onGoCalculator, onOpenLead }: DashboardProps) {
  const now = Date.now();

  const calcStats = useMemo(
    () => getCalculatorStats(events, 14, leads.map((l) => l.createdAt)),
    [events, leads],
  );

  const todayCount = leads.filter((l) => l.createdAt >= now - DAY_MS).length;
  const weekCount = leads.filter((l) => l.createdAt >= now - 7 * DAY_MS).length;
  const inProgress = leads.filter((l) =>
    ["عرض سعر", "قيد التفاوض", "قياس / معاينة"].includes(l.status),
  ).length;
  const completed = leads.filter((l) => l.status === "مكتمل").length;
  const denominator = leads.filter((l) => l.status !== "ملغي").length;
  const conversion = denominator ? Math.round((completed / denominator) * 1000) / 10 : 0;
  const pipelineValue = leads
    .filter((l) => l.status !== "مكتمل" && l.status !== "ملغي")
    .reduce((sum, l) => sum + (l.estimatedValue ?? 0), 0);
  const completedValue = leads
    .filter((l) => l.status === "مكتمل")
    .reduce((sum, l) => sum + (l.estimatedValue ?? 0), 0);

  const dailyLeads = useMemo(() => {
    const days: Array<{ label: string; value: number }> = [];
    for (let d = 13; d >= 0; d--) {
      const start = new Date(now - d * DAY_MS);
      start.setHours(0, 0, 0, 0);
      const end = start.getTime() + DAY_MS;
      days.push({
        label: start.toLocaleDateString("ar", { day: "numeric", month: "short" }),
        value: leads.filter((l) => l.createdAt >= start.getTime() && l.createdAt < end).length,
      });
    }
    return days;
  }, [leads, now]);

  const statusItems = useMemo(
    () =>
      (["جديد", "تم التواصل", "قياس / معاينة", "عرض سعر", "قيد التفاوض", "مكتمل", "ملغي"] as const).map(
        (s) => ({ label: s, count: leads.filter((l) => l.status === s).length }),
      ),
    [leads],
  );

  const serviceDemand = useMemo(() => {
    const counts = new Map<string, number>();
    for (const l of leads) counts.set(l.service, (counts.get(l.service) ?? 0) + 1);
    const total = leads.length || 1;
    return Array.from(counts.entries())
      .map(([label, count]) => ({ label, count, pct: Math.round((count / total) * 1000) / 10 }))
      .sort((a, b) => b.count - a.count);
  }, [leads]);

  const recent = [...leads].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  const hasCalcData = calcStats.views > 0;

  return (
    <div className="space-y-6">
      {/* مؤشرات رئيسية */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={<Users size={18} />} label="إجمالي العملاء المحتملين" value={String(leads.length)} hint={`${todayCount} جديد اليوم — و${weekCount} هذا الأسبوع`} />
        <Kpi icon={<Clock3 size={18} />} label="قيد المتابعة الآن" value={String(inProgress)} hint="في مراحل القياس وعرض السعر والتفاوض" />
        <Kpi icon={<CheckCircle2 size={18} />} label="طلبات مكتملة" value={String(completed)} hint={completedValue ? `بقيمة تقديرية ${completedValue.toLocaleString("en")} ر.س` : "لم تُضبط قيم بعد"} accent />
        <Kpi icon={<Percent size={18} />} label="نسبة الإغلاق الناجح" value={`${conversion}٪`} hint={pipelineValue ? `قيمة الفرص الجارية: ${pipelineValue.toLocaleString("en")} ر.س` : "أضف قيمًا تقديرية للعملاء لعرض قيمة خط المبيعات"} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <Panel title="العملاء الجدد يوميًا" subtitle="آخر ١٤ يومًا — من نموذج الموقع والحاسبة والإدخال اليدوي">
          <BarChart data={dailyLeads} ariaLabel="عدد العملاء الجدد لكل يوم خلال آخر ١٤ يومًا" />
        </Panel>
        <Panel title="توزيع الحالات" subtitle="أين تقف طلبات العملاء الآن في خط المبيعات؟">
          <Donut items={statusItems} />
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <Panel title="أحدث العملاء المحتملين" subtitle="اضغط الاسم لفتح الملف والملاحظات">
          {recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-steel">لا يوجد عملاء بعد — أضف أول عميل من تبويب «العملاء».</p>
          ) : (
            <ul className="divide-y divide-white/6">
              {recent.map((lead) => (
                <li key={lead.id} className="flex flex-wrap items-center gap-3 py-3.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 font-bold text-accent" aria-hidden="true">
                    {lead.name.trim().charAt(0) || "ع"}
                  </span>
                  <button type="button" onClick={() => onOpenLead(lead)} className="text-right">
                    <span className="block font-bold text-paper transition hover:text-accent">{lead.name}</span>
                    <span className="block text-xs text-steel">
                      {lead.service} — {lead.city || "بدون مدينة"}
                    </span>
                  </button>
                  <span className="mr-auto flex items-center gap-2">
                    <span className="rounded-full border border-white/12 px-3 py-1 text-xs font-semibold text-[#d7e5ea]">{lead.status}</span>
                    <a
                      href={phoneToWhatsApp(lead.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`واتساب ${lead.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366]/15 text-[#4ce07f] transition hover:bg-[#25D366] hover:text-white"
                    >
                      <MessageCircle size={15} />
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel title="الطلب الأكثر تكرارًا" subtitle="حسب خدمات العملاء المسجلين">
            <RankBars items={serviceDemand.slice(0, 5)} />
          </Panel>

          <section className="rounded-2xl border border-accent/25 bg-gradient-to-bl from-accent/12 to-panel/60 p-6" aria-label="ملخص أداء الحاسبات">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-bold text-paper">
                  <Calculator size={20} className="text-accent" aria-hidden="true" />
                  أداء حاسبة عرض السعر
                </h3>
                <p className="mt-1 text-sm text-steel">آخر ١٤ يومًا</p>
              </div>
              <button
                type="button"
                onClick={onGoCalculator}
                className="shrink-0 rounded-full bg-accent px-4 py-2 text-xs font-bold text-[#07333f] transition hover:bg-ice"
              >
                التفاصيل الكاملة
              </button>
            </div>
            {hasCalcData ? (
              <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-ink/40 px-2 py-3">
                  <dd className="font-latin text-xl font-bold text-paper">{calcStats.views}</dd>
                  <dt className="mt-0.5 text-[11px] text-steel">فتح الحاسبة</dt>
                </div>
                <div className="rounded-xl bg-ink/40 px-2 py-3">
                  <dd className="font-latin text-xl font-bold text-emerald-300">{calcStats.submitted}</dd>
                  <dt className="mt-0.5 text-[11px] text-steel">طلب مُرسل</dt>
                </div>
                <div className="rounded-xl bg-ink/40 px-2 py-3">
                  <dd className="font-latin text-xl font-bold text-accent">{calcStats.viewToSubmitPct}٪</dd>
                  <dt className="mt-0.5 text-[11px] text-steel">معدل التحويل</dt>
                </div>
              </dl>
            ) : (
              <p className="mt-4 text-sm leading-6 text-steel">
                ستظهر إحصائيات الحاسبة هنا فور بدء الزوار باستخدامها في الموقع.
              </p>
            )}
            <p className="mt-4 flex items-center gap-2 text-xs text-steel">
              <TrendingUp size={14} className="text-accent" aria-hidden="true" />
              الخدمة الأكثر اختيارًا في حاسبة الموقع: {calcStats.serviceCounts[0]?.label ?? SERVICES[0].title}
            </p>
            <p className="mt-1.5 flex items-center gap-2 text-xs text-steel">
              <UserPlus size={14} className="text-accent" aria-hidden="true" />
              العملاء الجدد الواردون من الموقع يظهرون هنا وفي تبويب «العملاء» تلقائيًا
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
