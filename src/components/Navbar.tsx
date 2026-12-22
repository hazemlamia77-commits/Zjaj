import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Instagram, Menu, MessageCircle, X } from "lucide-react";
import Logo from "./Logo";
import { SITE, primaryChatLink, hasWhatsapp } from "../config/site";

const LINKS = [
  { id: "home", label: "الرئيسية" },
  { id: "about", label: "من نحن" },
  { id: "services", label: "خدماتنا" },
  { id: "projects", label: "أعمالنا" },
  { id: "contact", label: "تواصل معنا" },
] as const;

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("home");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // مؤشر القسم الحالي أثناء التمرير
  useEffect(() => {
    const sections = LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
        }
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // قفل تمرير الصفحة عند فتح قائمة الجوال
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "border-b border-white/10 bg-ink/85 shadow-[0_10px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl"
            : "bg-transparent"
        }`}
      >
        <nav
          className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between px-5 lg:px-8"
          aria-label="التنقل الرئيسي"
        >
          <Logo />

          {/* روابط سطح المكتب */}
          <ul className="hidden items-center gap-8 lg:flex">
            {LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  aria-current={active === link.id ? "true" : undefined}
                  className={`relative py-2 text-[0.95rem] font-medium transition-colors ${
                    active === link.id ? "text-paper" : "text-steel hover:text-paper"
                  }`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-0.5 right-0 h-0.5 bg-accent transition-all duration-300 ${
                      active === link.id ? "w-full" : "w-0"
                    }`}
                  />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="حساب زجاج سكريت على إنستغرام"
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-white/15 text-steel transition hover:border-accent hover:text-accent sm:flex"
            >
              <Instagram size={18} />
            </a>
            <a
              href="#contact"
              className="hidden items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-[#07333f] transition hover:-translate-y-0.5 hover:bg-ice sm:inline-flex"
            >
              <MessageCircle size={17} aria-hidden="true" />
              اطلب عرض سعر
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="فتح القائمة"
              aria-expanded={open}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-paper lg:hidden"
            >
              <Menu size={22} />
            </button>
          </div>
        </nav>
      </header>

      {/* قائمة الجوال */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] flex flex-col bg-ink/97 backdrop-blur-2xl lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="قائمة التنقل"
          >
            <div className="flex h-[4.5rem] items-center justify-between px-5">
              <Logo compact />
              <button
                type="button"
                onClick={close}
                aria-label="إغلاق القائمة"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-paper"
              >
                <X size={22} />
              </button>
            </div>
            <nav className="flex flex-1 flex-col justify-center px-8" aria-label="روابط الجوال">
              <ul className="space-y-2">
                {LINKS.map((link, i) => (
                  <motion.li
                    key={link.id}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.06 * i, duration: 0.35 }}
                  >
                    <a
                      href={`#${link.id}`}
                      onClick={close}
                      className={`block border-b border-white/5 py-4 text-2xl font-bold transition-colors ${
                        active === link.id ? "text-accent" : "text-paper hover:text-accent"
                      }`}
                    >
                      {link.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.35 }}
                className="mt-10 flex flex-col gap-3"
              >
                <a
                  href="#contact"
                  onClick={close}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 font-bold text-[#07333f]"
                >
                  <MessageCircle size={19} aria-hidden="true" />
                  اطلب عرض سعر
                </a>
                <a
                  href={primaryChatLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3.5 font-semibold text-paper"
                >
                  <Instagram size={19} aria-hidden="true" />
                  {hasWhatsapp ? "راسلنا واتساب" : "راسلنا عبر إنستغرام"}
                </a>
              </motion.div>
            </nav>
            <p className="px-8 pb-8 text-center text-sm text-steel">
              {SITE.name} — {SITE.tagline}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
