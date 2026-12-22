import { Suspense, lazy, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowLeft, Instagram, MessageCircle, Ruler, ShieldCheck, Sparkles } from "lucide-react";
import { SITE, primaryChatLink, hasWhatsapp } from "../config/site";

// يُحمّل مشهد Three.js في حزمة منفصلة كسولة كي لا يثقل التحميل الأول
const GlassScene = lazy(() => import("./GlassScene"));

const ease = [0.22, 1, 0.36, 1] as const;

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease },
});

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  return (
    <section
      id="home"
      ref={ref}
      className="blueprint relative flex min-h-svh items-center overflow-hidden bg-ink"
      aria-label="الصفحة الرئيسية — زجاج سكريت"
    >
      {/* توهجات لونية خفيفة */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-[-10%] h-[34rem] w-[34rem] rounded-full bg-accent/15 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-20%] left-[-8%] h-[28rem] w-[28rem] rounded-full bg-[#2b7d94]/20 blur-[120px]"
      />

      {/* مشهد الألواح الزجاجية ثلاثي الأبعاد */}
      <Suspense fallback={null}>
        <GlassScene />
      </Suspense>

      {/* طبقة تدرّج لدمج المشهد مع بقية الصفحة */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/70 via-transparent to-ink"
      />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-24 pt-36 lg:px-8"
      >
        <div className="max-w-3xl">
          <motion.p
            {...fadeUp(0.05)}
            className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-wide text-accent"
          >
            <span className="h-px w-10 bg-accent" aria-hidden="true" />
            {SITE.tagline}
          </motion.p>

          <motion.h1
            {...fadeUp(0.15)}
            className="mt-6 text-[2.7rem] font-bold leading-[1.22] text-paper sm:text-6xl sm:leading-[1.18] lg:text-[4.6rem]"
          >
            شفافيةٌ تُبنى على ضوء،
            <br />
            <span className="text-accent">وقوةٌ تُقاس بالدقة</span>
          </motion.h1>

          <motion.p
            {...fadeUp(0.28)}
            className="mt-6 max-w-xl text-lg leading-9 text-[#c3d2d9]"
          >
            توريد وتركيب زجاج السيكوريت المقسّى حراريًا والمرايات في الدمام وجميع أنحاء
            المملكة — واجهات وأبواب منزلقة ودرابزين وكبائن دش وفواصل داخلية، بأبعاد مضبوطة على مساحتك.
          </motion.p>

          <motion.div {...fadeUp(0.42)} className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#contact"
              className="group inline-flex items-center gap-2.5 rounded-full bg-accent px-7 py-3.5 text-base font-bold text-[#07333f] shadow-[0_14px_36px_rgba(121,201,221,0.35)] transition hover:-translate-y-0.5 hover:bg-ice"
            >
              اطلب عرض سعر
              <ArrowLeft size={19} className="transition-transform group-hover:-translate-x-1" aria-hidden="true" />
            </a>
            <a
              href="#projects"
              className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-base font-semibold text-paper backdrop-blur transition hover:border-accent hover:text-accent"
            >
              اكتشف أعمالنا
            </a>
            {hasWhatsapp ? (
              <a
                href={primaryChatLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#25D366] px-6 py-3.5 text-base font-bold text-white shadow-[0_14px_36px_rgba(37,211,102,0.35)] transition hover:-translate-y-0.5 hover:bg-[#1eb85a]"
              >
                <MessageCircle size={20} aria-hidden="true" />
                راسلنا واتساب
              </a>
            ) : (
              <a
                href={primaryChatLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-steel transition hover:text-accent"
              >
                <Instagram size={18} aria-hidden="true" />
                تابعنا على إنستغرام
              </a>
            )}
          </motion.div>

          {/* خصائص المادة الثلاث */}
          <motion.ul
            {...fadeUp(0.56)}
            className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm text-[#b7c8d0]"
            aria-label="خصائص أعمالنا"
          >
            <li className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-accent" aria-hidden="true" />
              زجاج مقسّى حراريًا بأمان أعلى عند الكسر
            </li>
            <li className="flex items-center gap-2">
              <Ruler size={17} className="text-accent" aria-hidden="true" />
              قياس ميداني دقيق قبل التصنيع
            </li>
            <li className="flex items-center gap-2">
              <Sparkles size={17} className="text-accent" aria-hidden="true" />
              إطلالة نقية وإضاءة طبيعية كاملة
            </li>
          </motion.ul>
        </div>
      </motion.div>

      {/* بطاقات زجاجية عائمة (تظهر على الشاشات الكبيرة) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.85, ease }}
        className="glass-chip absolute left-[6%] top-[30%] z-10 hidden rounded-2xl px-5 py-4 xl:block"
      >
        <p className="font-latin text-2xl font-semibold text-paper" dir="ltr">
          620°C+
        </p>
        <p className="mt-1 text-xs text-[#b7c8d0]">حرارة التقسية الحرارية للزجاج</p>
      </motion.div>
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 1.05, ease }}
        className="glass-chip absolute bottom-[26%] left-[14%] z-10 hidden rounded-2xl px-5 py-4 xl:block"
      >
        <p className="text-2xl font-semibold text-paper">
          <span className="font-latin">6–12</span> <span className="text-sm text-accent">مم</span>
        </p>
        <p className="mt-1 text-xs text-[#b7c8d0]">سماكات شائعة حسب الاستخدام</p>
      </motion.div>

      {/* مؤشر التمرير */}
      <motion.a
        href="#about"
        aria-label="انتقل إلى قسم من نحن"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 1 }}
        className="absolute bottom-7 right-1/2 z-10 flex translate-x-1/2 flex-col items-center gap-2 text-steel transition hover:text-accent"
      >
        <span className="text-xs font-medium">مرّر لأسفل</span>
        <motion.span
          animate={{ y: [0, 7, 0] }}
          transition={{ repeat: Infinity, duration: 1.9, ease: "easeInOut" }}
        >
          <ArrowDown size={18} aria-hidden="true" />
        </motion.span>
      </motion.a>
    </section>
  );
}
