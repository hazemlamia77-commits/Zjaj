import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Instagram, MessageCircle } from "lucide-react";
import { primaryChatLink, hasWhatsapp } from "../config/site";

/** زر تواصل عائم بارز لكن غير متطفل — يظهر بعد تمرير بسيط ويختفي داخل قسم التواصل */
export default function FloatingContact() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const pastHero = window.scrollY > window.innerHeight * 0.55;
      const contact = document.getElementById("contact");
      let beforeContact = true;
      if (contact) {
        const rect = contact.getBoundingClientRect();
        beforeContact = rect.top > window.innerHeight * 0.6;
      }
      setVisible(pastHero && beforeContact);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const Icon = hasWhatsapp ? MessageCircle : Instagram;

  return (
    <AnimatePresence>
      {visible && (
        <motion.a
          initial={{ opacity: 0, y: 18, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.92 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          href={primaryChatLink()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={hasWhatsapp ? "راسل زجاج سكريت عبر واتساب" : "راسل زجاج سكريت عبر إنستغرام"}
          className={`group fixed bottom-5 left-5 z-40 flex items-center gap-2.5 rounded-full py-3 pl-5 pr-4 font-bold shadow-[0_16px_40px_rgba(0,0,0,0.45)] transition ${
            hasWhatsapp ? "bg-[#25D366] text-white hover:bg-[#1eb85a]" : "bg-accent text-[#07333f] hover:bg-ice"
          }`}
        >
          <span className="relative flex h-6 w-6 items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-ping rounded-full bg-white/35 [animation-duration:2.2s]"
            />
            <Icon size={21} className="relative" aria-hidden="true" />
          </span>
          <span className="text-sm">{hasWhatsapp ? "راسلنا واتساب" : "راسلنا إنستغرام"}</span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
