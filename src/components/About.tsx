import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, Instagram } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { SITE } from "../config/site";

const BADGES = ["زجاج مقسّى حراريًا (سيكوريت)", "مرايات على الطلب", "توريد وتركيب بالدمام وجميع مناطق المملكة", "قياس ميداني قبل التصنيع"];

export default function About() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [36, -36]);
  const chipY = useTransform(scrollYProgress, [0, 1], [-14, 20]);

  return (
    <section id="about" className="bg-paper py-24 md:py-32" aria-label="من نحن">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 lg:grid-cols-2 lg:gap-20 lg:px-8">
        {/* النص */}
        <div>
          <SectionHeading
            kicker="من نحن"
            title="زجاجٌ معماري يقوم على الدقة قبل المظهر"
            subtitle="«زجاج سكريت الدمام» هو الاسم التجاري لـ«مؤسسة الدوسري لزجاج السكريت والمرايات» — متخصصة في توريد وتركيب الزجاج المقسّى حراريًا (السيكوريت) والمرايات في الدمام وجميع أنحاء المملكة العربية السعودية."
          />

          <Reveal delay={0.12}>
            <p className="mt-6 leading-9 text-steel-dark">
              تتحول ألواح الزجاج العادية بين أيدينا إلى واجهات مضيئة، أبواب منزلقة صامتة الحركة،
              درابزين يحفظ انفتاح المكان، وكبائن دش وفواصل داخلية ومرايات تمنح كل مساحة وضوحها —
              مع اختيار السماكة والإكسسوار المناسبين لكل استخدام بعد قياس الموقع فعليًا."
            </p>
          </Reveal>

          <Reveal delay={0.2}>
            <ul className="mt-8 flex flex-wrap gap-2.5" aria-label="ما يميز عملنا">
              {BADGES.map((b) => (
                <li
                  key={b}
                  className="rounded-full border border-accent-deep/25 bg-ice/60 px-4 py-1.5 text-sm font-medium text-[#14586b]"
                >
                  {b}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.28}>
            <div className="mt-10 flex flex-wrap items-center gap-5">
              <a
                href="#services"
                className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-bold text-paper transition hover:-translate-y-0.5 hover:bg-panel"
              >
                تصفّح خدماتنا
                <ArrowLeft size={17} className="transition-transform group-hover:-translate-x-1" aria-hidden="true" />
              </a>
              <a
                href={SITE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-accent-deep transition hover:text-ink"
              >
                <Instagram size={18} aria-hidden="true" />
                شاهد أحدث الأعمال على إنستغرام
                <span dir="ltr" className="font-latin text-[13px] text-steel-dark">
                  {SITE.instagramHandle}
                </span>
              </a>
            </div>
          </Reveal>
        </div>

        {/* الصورة مع بارالاك्स خفيف */}
        <div ref={ref} className="relative">
          <Reveal delay={0.1} y={36}>
            <div className="relative overflow-hidden rounded-[1.75rem] shadow-[0_30px_70px_rgba(11,17,20,0.22)]">
              <motion.img
                src="/images/facade.jpg"
                alt="مبنى حديث بواجهة زجاجية متموجة تعكس السماء"
                style={{ y: imgY }}
                className="h-[30rem] w-full scale-[1.12] object-cover md:h-[34rem]"
                loading="lazy"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
            </div>
          </Reveal>

          <motion.div
            style={{ y: chipY }}
            className="absolute -bottom-6 right-6 rounded-2xl bg-ink px-6 py-5 shadow-[0_20px_45px_rgba(11,17,20,0.35)] md:-right-4"
          >
            <p className="font-latin text-sm tracking-[0.25em] text-accent" dir="ltr">
              TEMPERED GLASS
            </p>
            <p className="mt-1.5 text-sm leading-6 text-[#c3d2d9]">
              زجاج مقسّى حراريًا — يُسخّن فوق 620°م
              <br />
              ثم يُبرّد فجأة لقوة استثنائية
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
