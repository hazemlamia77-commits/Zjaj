import { useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { ADVANTAGES, THICKNESS_GUIDE } from "../data/content";
import { trackEvent } from "../crm/store";

/** لماذا الزجاج المقسّى + دليل تفاعلي لسماكات الألواح الشائعة */
export default function WhyGlass() {
  const [selected, setSelected] = useState(THICKNESS_GUIDE[1]); // 8 مم افتراضيًا
  const thicknessPx = 10 + selected.mm * 3.2; // تجسيد بصري متناسب مع السماكة

  return (
    <section id="why" className="bg-mist py-24 md:py-32" aria-label="لماذا الزجاج المقسّى">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          kicker="لماذا السيكوريت؟"
          title="قوة الزجاج المقسّى… بأمانٍ يليق بمكانك"
          subtitle="الزجاج المقسّى حراريًا ليس مجرد زجاج سميك — إنه زجاج أُعيدت بنيته بالحرارة والتبريد المفاجئ ليصبح أقوى وأكثر أمانًا ومناسبًا للواجهات والفواصل والأبواب عالية الحركة."
        />

        {/* مزايا المادة */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ADVANTAGES.map((adv, i) => {
            const Icon = adv.icon;
            return (
              <Reveal key={adv.title} delay={(i % 3) * 0.1} className={i === ADVANTAGES.length - 1 ? "sm:col-span-2 lg:col-span-1" : ""}>
                <article className="group h-full rounded-2xl border border-ink/5 bg-paper p-7 shadow-[0_10px_35px_rgba(11,17,20,0.05)] transition hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(11,17,20,0.1)]">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-ice text-accent-deep transition group-hover:bg-accent-deep group-hover:text-white">
                    <Icon size={23} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-ink">{adv.title}</h3>
                  <p className="mt-2.5 text-[0.95rem] leading-7 text-steel-dark">{adv.description}</p>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* دليل السماكات التفاعلي */}
        <Reveal delay={0.1}>
          <div className="blueprint mt-16 overflow-hidden rounded-[1.75rem] bg-ink">
            <div className="grid lg:grid-cols-[1.1fr_1fr]">
              {/* الجانب البصري: لوح تتغير سماكة حافته */}
              <div className="relative flex min-h-[19rem] items-center justify-center overflow-hidden p-10" aria-hidden="true">
                <div className="absolute left-1/4 top-8 h-44 w-44 rounded-full bg-accent/15 blur-[70px]" />
                <motion.div
                  animate={{ width: thicknessPx }}
                  transition={{ type: "spring", stiffness: 160, damping: 22 }}
                  className="relative flex h-56 items-stretch justify-center overflow-visible"
                >
                  <div className="h-full w-full rounded-[3px] bg-gradient-to-b from-[#cfeef7] via-[#8fc9db] to-[#5ea7bd] shadow-[0_0_45px_rgba(121,201,221,0.45)]" />
                  <div className="absolute inset-y-0 right-full mr-3 flex items-center">
                    <span className="whitespace-nowrap font-latin text-sm font-medium text-accent" dir="ltr">
                      {selected.mm} mm
                    </span>
                  </div>
                </motion.div>
                <p className="absolute bottom-5 text-xs text-steel">تمثيل بصري لحافة اللوح بحسب السماكة المختارة</p>
              </div>

              {/* الجانب التفاعلي */}
              <div className="p-8 md:p-11">
                <h3 className="text-2xl font-bold text-paper">أيّ سماكة تناسب عملك؟</h3>
                <p className="mt-3 leading-8 text-steel">
                  اختر سماكة لترى استخداماتها الشائعة. الاختيار النهائي يتم بعد قياس موقعك
                  ومراجعة نوع الإكسسوارات وظروف التركيب.
                </p>

                <div className="mt-7 flex flex-wrap gap-2.5" role="tablist" aria-label="سماكات الزجاج المقسّى">
                  {THICKNESS_GUIDE.map((t) => {
                    const isActive = t.mm === selected.mm;
                    return (
                      <button
                        key={t.mm}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => { setSelected(t); trackEvent("guide_thickness", { thickness: t.mm }); }}
                        className={`rounded-full px-5 py-2.5 font-latin text-sm font-semibold transition ${
                          isActive
                            ? "bg-accent text-[#07333f] shadow-[0_8px_22px_rgba(121,201,221,0.4)]"
                            : "border border-white/20 text-[#c3d2d9] hover:border-accent hover:text-accent"
                        }`}
                        dir="ltr"
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>

                <motion.ul
                  key={selected.mm}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="mt-7 space-y-3"
                  aria-label={`استخدامات شائعة لسماكة ${selected.label}`}
                >
                  {selected.uses.map((use) => (
                    <li key={use} className="flex items-start gap-3 text-[0.98rem] text-[#d7e5ea]">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent">
                        <Check size={13} aria-hidden="true" />
                      </span>
                      {use}
                    </li>
                  ))}
                </motion.ul>

                <a
                  href="#quote"
                  className="mt-8 inline-flex rounded-full border border-accent/50 px-6 py-3 text-sm font-bold text-accent transition hover:bg-accent hover:text-[#07333f]"
                >
                  جرّب حاسبة المساحة بالسماكة التي تناسبك
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
