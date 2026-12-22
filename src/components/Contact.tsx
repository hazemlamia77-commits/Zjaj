import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Copy,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import Reveal from "./Reveal";
import { SERVICES } from "../data/content";
import { SITE, whatsappLink, hasWhatsapp } from "../config/site";
import { createLead, trackEvent } from "../crm/store";

export interface ContactPrefill {
  nonce: number;
  service?: string;
  message?: string;
}

interface ContactProps {
  prefill: ContactPrefill | null;
}

interface FormState {
  name: string;
  phone: string;
  service: string;
  city: string;
  details: string;
}

interface FormErrors {
  name?: string;
  phone?: string;
  details?: string;
}

const INITIAL: FormState = { name: "", phone: "", service: SERVICES[1].title, city: "", details: "" };

export default function Contact({ prefill }: ContactProps) {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<FormErrors>({});
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // استقبال بيانات جاهزة من بطاقات الخدمات / حاسبة المساحة
  useEffect(() => {
    if (!prefill) return;
    setForm((f) => ({
      ...f,
      service: prefill.service ?? f.service,
      details: prefill.message ?? f.details,
    }));
    setSentMessage(null);
  }, [prefill]);

  const update = (key: keyof FormState, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (form.name.trim().length < 2) next.name = "فضلًا أدخل اسمك الكريم (حرفين على الأقل).";
    const phoneDigits = form.phone.replace(/[^\d]/g, "");
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      next.phone = "فضلًا أدخل رقم جوال صحيح (7–15 رقمًا، مع رمز الدولة إن أمكن).";
    }
    if (form.details.trim().length < 10) {
      next.details = "اكتب لنا تفاصيل طلبك باختصار (10 أحرف على الأقل) — نوع العمل والأبعاد إن توفرت.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildMessage = (): string => {
    const lines = [
      `طلب عرض سعر — ${SITE.name}`,
      `الاسم: ${form.name.trim()}`,
      `رقم الجوال: ${form.phone.trim()}`,
      `نوع الخدمة: ${form.service}`,
    ];
    if (form.city.trim()) lines.push(`المدينة/الموقع: ${form.city.trim()}`);
    lines.push("", "تفاصيل الطلب:", form.details.trim());
    return lines.join("\n");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const message = buildMessage();
    setSentMessage(message);

    // إنشاء عميل محتمل تلقائيًا في CRM + قياس تحويل الحاسبة/النموذج
    const fromCalculator = form.details.includes("سماكة الزجاج المطلوبة");
    const thicknessMatch = form.details.match(/سماكة الزجاج المطلوبة:\s*(\d+)/);
    const areaMatch = form.details.match(/مساحة تقديرية\s*([\d.]+)/);
    createLead({
      name: form.name,
      phone: form.phone,
      service: form.service,
      city: form.city,
      details: form.details,
      source: fromCalculator ? "حاسبة عرض السعر" : "الموقع",
    });
    trackEvent("lead_submitted", {
      service: form.service,
      thickness: thicknessMatch ? Number(thicknessMatch[1]) : undefined,
      area: areaMatch ? Number(areaMatch[1]) : undefined,
    });
    setCopied(false);

    const wa = whatsappLink(message);
    if (wa) {
      window.open(wa, "_blank", "noopener,noreferrer");
    } else {
      // بدون رقم واتساب مؤكد: نفتح إنستغرام فورًا (داخل فعل المستخدم) ثم ننسخ الرسالة
      window.open(SITE.instagramUrl, "_blank", "noopener,noreferrer");
      try {
        await navigator.clipboard.writeText(message);
        setCopied(true);
      } catch {
        setCopied(false);
      }
    }
  };

  const copyAgain = async () => {
    if (!sentMessage) return;
    try {
      await navigator.clipboard.writeText(sentMessage);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const reopenChat = () => {
    if (!sentMessage) return;
    window.open(whatsappLink(sentMessage) ?? SITE.instagramUrl, "_blank", "noopener,noreferrer");
  };

  const contactChannels = [
    {
      icon: Instagram,
      title: "إنستغرام",
      value: SITE.instagramHandle,
      href: SITE.instagramUrl,
      action: "تابعنا وراسلنا مباشرة",
    },
    ...(hasWhatsapp
      ? [
          {
            icon: MessageCircle,
            title: "واتساب",
            value: SITE.phoneDisplay || "محادثة واتساب مباشرة",
            href: whatsappLink()!,
            action: "ابدأ محادثة الآن",
          },
        ]
      : []),
    ...(SITE.phoneDisplay
      ? [
          {
            icon: Phone,
            title: "اتصال هاتفي",
            value: SITE.phoneDisplay,
            href: `tel:${SITE.phoneDisplay.replace(/\s/g, "")}`,
            action: "اتصل بنا",
          },
        ]
      : []),
    ...(SITE.email
      ? [
          {
            icon: Mail,
            title: "البريد الإلكتروني",
            value: SITE.email,
            href: `mailto:${SITE.email}`,
            action: "أرسل بريدًا",
          },
        ]
      : []),
    ...(SITE.location
      ? [
          {
            icon: MapPin,
            title: "الموقع / منطقة الخدمة",
            value: SITE.location,
            href: SITE.instagramUrl,
            action: "تفاصيل أكثر على إنستغرام",
          },
        ]
      : []),
    ...(SITE.workingHours
      ? [
          {
            icon: Clock3,
            title: "ساعات العمل",
            value: SITE.workingHours,
            href: SITE.instagramUrl,
            action: "تابع المستجدات على إنستغرام",
          },
        ]
      : []),
  ];

  const fieldError = (msg?: string) =>
    msg ? (
      <p className="mt-2 flex items-center gap-1.5 text-sm text-[#f0a0a0]" role="alert">
        <AlertCircle size={15} aria-hidden="true" />
        {msg}
      </p>
    ) : null;

  return (
    <section id="contact" className="blueprint relative overflow-hidden bg-ink py-24 md:py-32" aria-label="تواصل معنا واطلب عرض سعر">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/4 h-96 w-96 rounded-full bg-accent/12 blur-[120px]"
      />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
          {/* قنوات التواصل */}
          <div>
            <Reveal>
              <p className="flex items-center gap-3 text-sm font-semibold text-accent">
                <span className="h-px w-10 bg-accent" aria-hidden="true" />
                تواصل معنا
              </p>
              <h2 className="mt-4 text-3xl font-bold leading-snug text-paper md:text-[2.6rem] md:leading-[1.25]">
                جاهز نأخذ مقاسات مساحتك؟
              </h2>
              <p className="mt-5 text-lg leading-9 text-steel">
                املأ النموذج بتفاصيل طلبك وسيُجهّز لك رسالة مرتبة ترسلها إلينا مباشرة.
                كلما كانت الأبعاد ونوع العمل أوضح، كان عرض السعر أسرع وأدق.
              </p>
            </Reveal>

            <div className="mt-10 space-y-4">
              {contactChannels.map((ch, i) => {
                const Icon = ch.icon;
                return (
                  <Reveal key={ch.title} delay={i * 0.07} y={16}>
                    <a
                      href={ch.href}
                      target={ch.href.startsWith("http") ? "_blank" : undefined}
                      rel={ch.href.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-panel/70 px-5 py-4 transition hover:border-accent/45 hover:bg-panel"
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent transition group-hover:bg-accent group-hover:text-[#07333f]">
                        <Icon size={22} aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm text-steel">{ch.title}</span>
                        <span className="block truncate font-bold text-paper" dir={ch.value.startsWith("@") || ch.value.includes("@") ? "ltr" : undefined} style={{ textAlign: "right" }}>
                          {ch.value}
                        </span>
                        <span className="block text-sm text-accent">{ch.action}</span>
                      </span>
                    </a>
                  </Reveal>
                );
              })}
            </div>
          </div>

          {/* نموذج الطلب */}
          <Reveal delay={0.12}>
            <div className="glass-chip rounded-[1.6rem] p-7 md:p-9">
              <AnimatePresence mode="wait">
                {sentMessage ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="py-2"
                    role="status"
                  >
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent/20 text-accent">
                      <CheckCircle2 size={34} aria-hidden="true" />
                    </span>
                    <h3 className="mt-6 text-2xl font-bold text-paper">تم تجهيز رسالتك بنجاح</h3>
                    <p className="mt-3 leading-8 text-steel">
                      {hasWhatsapp
                        ? "فتحنا لك محادثة واتساب تحتوي طلبك كاملًا — فقط اضغط «إرسال» هناك، وسنرد عليك على رقمك الذي كتبته في النموذج."
                        : "نسخنا رسالتك وفتحنا حسابنا على إنستغرام — الصق الرسالة في المحادثة وأرسلها، وسنرد عليك على رقم جوالك المدون فيها."}
                      {copied && !hasWhatsapp && (
                        <span className="mt-1 block text-sm text-accent">تم نسخ نص الرسالة إلى الحافظة تلقائيًا (Ctrl+V / لصق في المحادثة).</span>
                      )}
                    </p>

                    <pre
                      dir="rtl"
                      className="mt-6 max-h-52 overflow-auto whitespace-pre-wrap rounded-xl border border-white/10 bg-ink/60 p-5 text-sm leading-7 text-[#d7e5ea]"
                      aria-label="نص الرسالة المُجهّزة"
                    >
                      {sentMessage}
                    </pre>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={reopenChat}
                        className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-[#07333f] transition hover:-translate-y-0.5 hover:bg-ice"
                      >
                        <Send size={17} aria-hidden="true" />
                        {hasWhatsapp ? "افتح واتساب مجددًا" : "افتح إنستغرام مجددًا"}
                      </button>
                      <button
                        type="button"
                        onClick={copyAgain}
                        className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-paper transition hover:border-accent hover:text-accent"
                      >
                        <Copy size={17} aria-hidden="true" />
                        {copied ? "تم النسخ ✓" : "نسخ الرسالة مجددًا"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSentMessage(null);
                          setForm(INITIAL);
                        }}
                        className="inline-flex items-center px-4 py-3 text-sm font-semibold text-steel transition hover:text-paper"
                      >
                        إرسال طلب آخر
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.3 }}
                    onSubmit={handleSubmit}
                    noValidate
                  >
                    <h3 className="text-xl font-bold text-paper">نموذج طلب عرض سعر</h3>
                    <p className="mt-1.5 text-sm text-steel">حقول الاسم والجوال والتفاصيل مطلوبة لنتواصل معك بدقة.</p>

                    <div className="mt-7 grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="ct-name" className="mb-2 block text-sm font-semibold text-paper">
                          الاسم الكريم <span className="text-accent" aria-hidden="true">*</span>
                        </label>
                        <input
                          id="ct-name"
                          type="text"
                          autoComplete="name"
                          placeholder="مثال: أحمد محمد"
                          className={`field ${errors.name ? "field-error" : ""}`}
                          value={form.name}
                          onChange={(e) => update("name", e.target.value)}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? "ct-name-error" : undefined}
                        />
                        {fieldError(errors.name)}
                      </div>

                      <div>
                        <label htmlFor="ct-phone" className="mb-2 block text-sm font-semibold text-paper">
                          رقم الجوال <span className="text-accent" aria-hidden="true">*</span>
                        </label>
                        <input
                          id="ct-phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          placeholder="مع رمز الدولة إن أمكن"
                          className={`field text-left font-latin ${errors.phone ? "field-error" : ""}`}
                          value={form.phone}
                          onChange={(e) => update("phone", e.target.value)}
                          aria-invalid={Boolean(errors.phone)}
                          dir="ltr"
                        />
                        {fieldError(errors.phone)}
                      </div>

                      <div>
                        <label htmlFor="ct-service" className="mb-2 block text-sm font-semibold text-paper">
                          نوع الخدمة
                        </label>
                        <select
                          id="ct-service"
                          className="field"
                          value={form.service}
                          onChange={(e) => update("service", e.target.value)}
                        >
                          {SERVICES.map((s) => (
                            <option key={s.id} value={s.title}>
                              {s.title}
                            </option>
                          ))}
                          <option value="عمل زجاجي آخر">عمل زجاجي آخر / استشارة عامة</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="ct-city" className="mb-2 block text-sm font-semibold text-paper">
                          المدينة / موقع العمل <span className="font-normal text-steel">(اختياري)</span>
                        </label>
                        <input
                          id="ct-city"
                          type="text"
                          autoComplete="address-level2"
                          placeholder="المدينة أو الحي"
                          className="field"
                          value={form.city}
                          onChange={(e) => update("city", e.target.value)}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="ct-details" className="mb-2 block text-sm font-semibold text-paper">
                          تفاصيل الطلب <span className="text-accent" aria-hidden="true">*</span>
                        </label>
                        <textarea
                          id="ct-details"
                          rows={4}
                          placeholder="مثال: باب زجاج سيكوريت بعرض 90 سم وارتفاع 210 سم لمدخل محل، مع مقبض ستانلس…"
                          className={`field resize-none leading-7 ${errors.details ? "field-error" : ""}`}
                          value={form.details}
                          onChange={(e) => update("details", e.target.value)}
                          aria-invalid={Boolean(errors.details)}
                        />
                        {fieldError(errors.details)}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="group mt-7 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-accent px-7 py-4 text-base font-bold text-[#07333f] transition hover:-translate-y-0.5 hover:bg-ice sm:w-auto"
                    >
                      <Send size={19} className="-scale-x-100 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                      {hasWhatsapp ? "إرسال الطلب عبر واتساب" : "جهّز رسالتي وأرسلها عبر إنستغرام"}
                    </button>
                    <p className="mt-4 text-sm leading-6 text-steel">
                      بالضغط على الزر سيتم تجهيز رسالة منظمة ببيانات طلبك لإرسالها إلينا عبر{" "}
                      {hasWhatsapp ? "واتساب" : "إنستغرام"} — بدون حفظ بياناتك على هذا الموقع.
                    </p>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
