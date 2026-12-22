import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { FAQS } from "../data/content";

/** أسئلة شائعة عن الزجاج المقسّى — أكورديون سلس ومتاح بلوحة المفاتيح */
export default function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-paper py-24 md:py-32" aria-label="الأسئلة الشائعة">
      <div className="mx-auto max-w-4xl px-5 lg:px-8">
        <SectionHeading
          align="center"
          kicker="الأسئلة الشائعة"
          title="كل ما تريد معرفته عن السيكوريت"
          subtitle="إجابات سريعة عن طبيعة الزجاج المقسّى وحدوده واختيار السماكة المناسبة — وإن بقي سؤال، فريقنا على إنستغرام يجيبك مباشرة."
        />

        <div className="mt-12 space-y-3.5">
          {FAQS.map((faq, i) => {
            const open = openIndex === i;
            return (
              <Reveal key={faq.q} delay={i * 0.05} y={16}>
                <div
                  className={`overflow-hidden rounded-2xl border transition-colors ${
                    open ? "border-accent-deep/35 bg-ice/45" : "border-ink/10 bg-mist/60"
                  }`}
                >
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenIndex(open ? null : i)}
                      aria-expanded={open}
                      aria-controls={`faq-panel-${i}`}
                      id={`faq-button-${i}`}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-right"
                    >
                      <span className="text-base font-bold text-ink md:text-lg">{faq.q}</span>
                      <span
                        aria-hidden="true"
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition ${
                          open ? "bg-accent-deep text-white" : "bg-paper text-accent-deep shadow-sm"
                        }`}
                      >
                        {open ? <Minus size={17} /> : <Plus size={17} />}
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        id={`faq-panel-${i}`}
                        role="region"
                        aria-labelledby={`faq-button-${i}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <p className="px-6 pb-6 leading-8 text-steel-dark">{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
