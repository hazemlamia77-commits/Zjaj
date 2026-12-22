import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { STEPS } from "../data/content";

/** مراحل تنفيذ أي قطعة زجاج مقسّى — من القياس حتى التركيب */
export default function Process() {
  return (
    <section className="bg-paper py-24 md:py-32" aria-label="مراحل التنفيذ">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          kicker="مراحل التنفيذ"
          title="من القياس الأول حتى اللمسة الأخيرة"
          subtitle="لأن الزجاج المقسّى لا يُعدَّل بعد تصنيعه، تُبنى كل قطعة على أبعاد دقيقة مأخوذة من موقعك. هكذا تمرّ رحلة أي لوح زجاجي:"
        />

        <div className="relative mt-16">
          {/* خط الرحلة */}
          <div aria-hidden="true" className="absolute right-6 top-0 h-full w-px bg-accent-deep/20 md:right-0 md:top-8 md:h-px md:w-full" />

          <ol className="grid gap-12 md:grid-cols-4 md:gap-8">
            {STEPS.map((step, i) => (
              <Reveal key={step.num} delay={i * 0.12}>
                <li className="relative pr-16 md:pr-0 md:pt-0">
                  <span
                    aria-hidden="true"
                    className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center rounded-full border border-accent-deep/30 bg-paper font-latin text-sm font-semibold text-accent-deep shadow-[0_8px_20px_rgba(43,125,148,0.15)] md:relative md:mb-6"
                    dir="ltr"
                  >
                    {step.num}
                  </span>
                  <h3 className="text-lg font-bold text-ink">{step.title}</h3>
                  <p className="mt-2.5 text-[0.95rem] leading-7 text-steel-dark">{step.description}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>

        <Reveal delay={0.15}>
          <div className="mt-16 flex flex-col items-start justify-between gap-5 rounded-2xl border border-accent-deep/20 bg-ice/50 px-7 py-6 md:flex-row md:items-center">
            <p className="max-w-2xl leading-8 text-[#14586b]">
              <span className="font-bold">نقطة جوهرية:</span> أي ثقب أو تجويف أو زاوية خاصة يجب
              تحديدها قبل التقسية. لذلك نفضّل رفع المقاسات من المكان نفسه قبل بدء التصنيع.
            </p>
            <a
              href="#quote"
              className="shrink-0 rounded-full bg-accent-deep px-6 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-ink"
            >
              احسب مساحة زجاجك الآن
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
