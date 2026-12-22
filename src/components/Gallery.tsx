import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { PROJECTS } from "../data/content";
import { SITE } from "../config/site";

export default function Gallery() {
  const [lightbox, setLightbox] = useState<number | null>(null);

  const close = useCallback(() => setLightbox(null), []);
  const step = useCallback(
    (dir: 1 | -1) => {
      setLightbox((cur) => (cur === null ? cur : (cur + dir + PROJECTS.length) % PROJECTS.length));
    },
    [],
  );

  // تنقّل بلوحة المفاتيح وإغلاق بزر Escape
  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(1); // في RTL: السهم الأيسر = الصورة التالية
      if (e.key === "ArrowRight") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, close, step]);

  const current = lightbox !== null ? PROJECTS[lightbox] : null;

  return (
    <section id="projects" className="bg-paper py-24 md:py-32" aria-label="معرض الأعمال">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          kicker="معرض الأعمال"
          title="أعمال زجاجية تتكلم عن نفسها"
          subtitle="واجهات وأبواب ودرابزين وكبائن دش وفواصل داخلية — اضغط أي صورة لعرضها بحجم كامل، وتنقّل بينها بالأسهم أو بلوحة المفاتيح."
        />

        <Reveal delay={0.1}>
          <div className="mt-14 columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">
            {PROJECTS.map((p, i) => (
              <figure key={p.title} className="break-inside-avoid">
                <button
                  type="button"
                  onClick={() => setLightbox(i)}
                  className="group relative block w-full overflow-hidden rounded-2xl text-right shadow-[0_14px_40px_rgba(11,17,20,0.12)] focus-visible:outline-accent"
                  aria-label={`عرض صورة: ${p.title} — ${p.category}`}
                >
                  <img
                    src={p.image}
                    alt={p.imageAlt}
                    loading="lazy"
                    className={`w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] ${p.aspect}`}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent opacity-80 transition group-hover:opacity-100"
                  />
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                    <span>
                      <span className="block text-xs font-semibold text-accent">{p.category}</span>
                      <span className="mt-1 block text-lg font-bold text-paper">{p.title}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/35 bg-white/10 text-paper opacity-0 backdrop-blur transition group-hover:opacity-100"
                    >
                      <Expand size={17} />
                    </span>
                  </span>
                </button>
              </figure>
            ))}
          </div>
        </Reveal>

        {SITE.galleryNote && (
          <p className="mt-4 text-center text-sm text-steel">{SITE.galleryNote}</p>
        )}
      </div>

      {/* عارض الصور بملء الشاشة */}
      <AnimatePresence>
        {current && lightbox !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex flex-col bg-ink/96 backdrop-blur-xl"
            role="dialog"
            aria-modal="true"
            aria-label={`صورة ${lightbox + 1} من ${PROJECTS.length}: ${current.title}`}
            onClick={close}
          >
            <div className="flex items-center justify-between px-5 py-4 md:px-8">
              <p className="text-sm text-steel">
                <span className="font-latin" dir="ltr">
                  {lightbox + 1} / {PROJECTS.length}
                </span>
                <span className="mr-3 font-semibold text-paper">{current.title}</span>
                <span className="mr-2 text-accent">{current.category}</span>
              </p>
              <button
                type="button"
                onClick={close}
                aria-label="إغلاق عرض الصور"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-paper transition hover:border-accent hover:text-accent"
              >
                <X size={21} />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center px-4 pb-8 md:px-24" onClick={(e) => e.stopPropagation()}>
              <motion.img
                key={current.image + lightbox}
                src={current.image}
                alt={current.imageAlt}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="max-h-full max-w-full rounded-xl object-contain shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
              />

              <button
                type="button"
                onClick={() => step(1)}
                aria-label="الصورة التالية"
                className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-ink/60 text-paper backdrop-blur transition hover:border-accent hover:text-accent md:left-6"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="الصورة السابقة"
                className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-ink/60 text-paper backdrop-blur transition hover:border-accent hover:text-accent md:right-6"
              >
                <ChevronRight size={24} />
              </button>
            </div>

            <p className="pb-6 text-center text-xs text-steel">
              استخدم الأسهم في لوحة المفاتيح للتنقل، وزر Escape للإغلاق
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
