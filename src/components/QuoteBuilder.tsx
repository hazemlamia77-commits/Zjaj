import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Calculator, Weight } from "lucide-react";
import Reveal from "./Reveal";
import { SERVICES, THICKNESS_GUIDE } from "../data/content";
import { SITE } from "../config/site";
import { trackEvent } from "../crm/store";

/**
 * أداة تفاعلية: اختيار الخدمة والسماكة والأبعاد لحساب مساحة اللوح ووزنه التقريبي
 * (فيزيائيًا: كثافة الزجاج ≈ 2500 كغ/م³) ثم تجهيز رسالة طلب جاهزة للإرسال.
 * لا تتضمن أي أسعار — التسعير الفعلي يتم من النشاط بعد القياس.
 */

interface QuoteBuilderProps {
  onSend: (prefill: { service: string; message: string }) => void;
}

const FINISHES = ["شفاف نقي", "ساتان (مُصنفر للخصوصية)", "ملوّن / عاكس"] as const;

export default function QuoteBuilder({ onSend }: QuoteBuilderProps) {
  const [service, setService] = useState(SERVICES[1].title); // أبواب سيكوريت افتراضيًا
  const [thickness, setThickness] = useState(10);
  const [finish, setFinish] = useState<string>(FINISHES[0]);
  const [widthCm, setWidthCm] = useState("");
  const [heightCm, setHeightCm] = useState("");

  // ── قياس أداء الحاسبة (يُغذّي لوحة CRM) ──
  const viewTrackedRef = useRef(false);
  const startedRef = useRef(false);
  const dimsTrackedRef = useRef(false);

  useEffect(() => {
    if (viewTrackedRef.current) return;
    viewTrackedRef.current = true;
    trackEvent("calc_view");
  }, []);

  const markStarted = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("calc_started", { service, thickness, finish });
  };

  const calc = useMemo(() => {
    const w = parseFloat(widthCm);
    const h = parseFloat(heightCm);
    if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null;
    const area = (w / 100) * (h / 100); // م²
    const weightKg = area * (thickness / 1000) * 2500; // كغ تقريبي
    return { area, weightKg };
  }, [widthCm, heightCm, thickness]);

  useEffect(() => {
    if (calc && !dimsTrackedRef.current) {
      dimsTrackedRef.current = true;
      trackEvent("calc_dimension_complete", {
        service,
        thickness,
        finish,
        area: Number(calc.area.toFixed(2)),
        weight: Number(calc.weightKg.toFixed(1)),
      });
    }
    if (!calc) dimsTrackedRef.current = false;
  }, [calc, service, thickness, finish]);

  const buildMessage = () => {
    const lines = [
      `طلب عرض سعر — ${SITE.name}`,
      `نوع العمل: ${service}`,
      `سماكة الزجاج المطلوبة: ${thickness} مم`,
      `التشطيب/اللون: ${finish}`,
    ];
    if (calc) {
      lines.push(
        `الأبعاد التقريبية: ${widthCm} × ${heightCm} سم (مساحة تقديرية ${calc.area.toFixed(2)} م²)`,
      );
    }
    lines.push("أرجو التواصل معي لتحديد التفاصيل والموعد المناسب للقياس.");
    return lines.join("\n");
  };

  return (
    <section id="quote" className="blueprint relative overflow-hidden bg-coal py-24 md:py-32" aria-label="حاسبة طلب عرض السعر">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-accent/12 blur-[110px]"
      />
      <div className="relative mx-auto grid max-w-7xl items-start gap-12 px-5 lg:grid-cols-[1fr_1.15fr] lg:px-8">
        {/* الشرح */}
        <div>
          <Reveal>
            <p className="flex items-center gap-3 text-sm font-semibold text-accent">
              <span className="h-px w-10 bg-accent" aria-hidden="true" />
              خطوة واحدة قبل الاتصال
            </p>
            <h2 className="mt-4 text-3xl font-bold leading-snug text-paper md:text-[2.6rem] md:leading-[1.25]">
              جهّز طلبك في دقيقة،
              <br />
              واترك القياس الدقيق علينا
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-9 text-steel">
              حدّد نوع العمل والسماكة والأبعاد التقريبية لفتحتك إن توفرت لديك، وستحصل فورًا على
              مساحة اللوح ووزنه التقريبي ورسالة جاهزة تُرسلها إلينا — لنبدأ من حيث انتهيت لا من الصفر.
            </p>
          </Reveal>

          <Reveal delay={0.12}>
            <ul className="mt-8 space-y-4 text-[#c3d2d9]">
              <li className="flex items-start gap-3">
                <Calculator size={20} className="mt-1 shrink-0 text-accent" aria-hidden="true" />
                <span>المساحة والوزن المحسوبان هنا <b className="text-paper">تقديريان</b> لمساعدتك على تصوّر حجم القطعة — التسعير النهائي يأتي بعد قياس الموقع.</span>
              </li>
              <li className="flex items-start gap-3">
                <Weight size={20} className="mt-1 shrink-0 text-accent" aria-hidden="true" />
                <span>وزن اللوح يساعد في اختيار نظام التثبيت والإكسسوارات المناسب لسماكة الزجاج وحركة الباب أو الفاصل.</span>
              </li>
            </ul>
          </Reveal>
        </div>

        {/* الأداة */}
        <Reveal delay={0.15}>
          <div className="glass-chip rounded-[1.6rem] p-7 md:p-9">
            <div className="space-y-6">
              <div>
                <label htmlFor="qb-service" className="mb-2.5 block text-sm font-semibold text-paper">
                  نوع العمل
                </label>
                <select
                  id="qb-service"
                  className="field"
                  value={service}
                  onChange={(e) => { markStarted(); setService(e.target.value); trackEvent("calc_service", { service: e.target.value }); }}
                >
                  {SERVICES.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                  <option value="عمل زجاجي آخر">عمل زجاجي آخر</option>
                </select>
              </div>

              <div>
                <span className="mb-2.5 block text-sm font-semibold text-paper" id="qb-thickness-label">
                  سماكة الزجاج (مم)
                </span>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="qb-thickness-label">
                  {THICKNESS_GUIDE.map((t) => (
                    <button
                      key={t.mm}
                      type="button"
                      role="radio"
                      aria-checked={thickness === t.mm}
                      onClick={() => { markStarted(); setThickness(t.mm); trackEvent("calc_thickness", { thickness: t.mm, service, finish }); }}
                      className={`rounded-full px-4 py-2 font-latin text-sm font-semibold transition ${
                        thickness === t.mm
                          ? "bg-accent text-[#07333f]"
                          : "border border-white/20 text-[#c3d2d9] hover:border-accent hover:text-accent"
                      }`}
                      dir="ltr"
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-2.5 block text-sm font-semibold text-paper" id="qb-finish-label">
                  تشطيب / لون الزجاج
                </span>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="qb-finish-label">
                  {FINISHES.map((f) => (
                    <button
                      key={f}
                      type="button"
                      role="radio"
                      aria-checked={finish === f}
                      onClick={() => { markStarted(); setFinish(f); trackEvent("calc_finish", { finish: f, thickness, service }); }}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                        finish === f
                          ? "bg-accent text-[#07333f]"
                          : "border border-white/20 text-[#c3d2d9] hover:border-accent hover:text-accent"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-2.5 block text-sm font-semibold text-paper" id="qb-dims-label">
                  الأبعاد التقريبية للفتحة (اختياري)
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="qb-width" className="sr-only">
                      العرض بالسنتيمتر
                    </label>
                    <input
                      id="qb-width"
                      type="number"
                      inputMode="decimal"
                      min="1"
                      placeholder="العرض (سم)"
                      className="field text-left font-latin"
                      value={widthCm}
                      onChange={(e) => { markStarted(); setWidthCm(e.target.value); }}
                      dir="ltr"
                    />
                  </div>
                  <div>
                    <label htmlFor="qb-height" className="sr-only">
                      الارتفاع بالسنتيمتر
                    </label>
                    <input
                      id="qb-height"
                      type="number"
                      inputMode="decimal"
                      min="1"
                      placeholder="الارتفاع (سم)"
                      className="field text-left font-latin"
                      value={heightCm}
                      onChange={(e) => { markStarted(); setHeightCm(e.target.value); }}
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>

              {/* نتيجة الحساب */}
              <div
                aria-live="polite"
                className="flex flex-wrap items-center gap-x-10 gap-y-4 rounded-2xl border border-white/10 bg-ink/50 px-5 py-4"
              >
                {calc ? (
                  <>
                    <div>
                      <p className="font-latin text-2xl font-semibold text-paper" dir="ltr">
                        {calc.area.toFixed(2)} m²
                      </p>
                      <p className="text-xs text-steel">المساحة التقديرية للوح</p>
                    </div>
                    <div>
                      <p className="font-latin text-2xl font-semibold text-paper" dir="ltr">
                        ≈ {calc.weightKg.toFixed(1)} kg
                      </p>
                      <p className="text-xs text-steel">وزن تقريبي لسماكة {thickness} مم</p>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-steel">
                    أدخل العرض والارتفاع بالسنتيمتر لعرض المساحة والوزن التقديريين هنا.
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  trackEvent("calc_continue", {
                    service,
                    thickness,
                    finish,
                    area: calc ? Number(calc.area.toFixed(2)) : undefined,
                    weight: calc ? Number(calc.weightKg.toFixed(1)) : undefined,
                  });
                  onSend({ service, message: buildMessage() });
                }}
                className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-accent px-7 py-4 text-base font-bold text-[#07333f] transition hover:-translate-y-0.5 hover:bg-ice sm:w-auto"
              >
                تابع إرسال الطلب في نموذج التواصل
                <ArrowLeft size={19} className="transition-transform group-hover:-translate-x-1" aria-hidden="true" />
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
