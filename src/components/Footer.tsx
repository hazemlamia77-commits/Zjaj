import { Instagram, LockKeyhole, MessageCircle, Phone } from "lucide-react";
import Logo from "./Logo";
import { SITE, primaryChatLink, hasWhatsapp } from "../config/site";

const NAV = [
  { href: "#home", label: "الرئيسية" },
  { href: "#about", label: "من نحن" },
  { href: "#services", label: "خدماتنا" },
  { href: "#projects", label: "أعمالنا" },
  { href: "#faq", label: "الأسئلة الشائعة" },
  { href: "#contact", label: "تواصل معنا" },
];

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-white/10 bg-[#070b0d]" aria-label="تذييل الموقع">
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-center">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-7 text-steel">
              {SITE.orgName} — {SITE.tagline} في {SITE.location}. واجهات وأبواب ودرابزين وكبائن دش وفواصل ومرايات بأبعاد دقيقة على مساحتك.
            </p>
            {SITE.phoneDisplay && (
              <a
                href={`tel:${SITE.phoneDisplay.replace(/\s/g, "")}`}
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-paper transition hover:text-accent"
                aria-label={`اتصل بـ ${SITE.name} على ${SITE.phoneDisplay}`}
              >
                <Phone size={16} className="text-accent" aria-hidden="true" />
                <span dir="ltr" className="font-latin tracking-wide">
                  {SITE.phoneDisplay}
                </span>
              </a>
            )}
          </div>

          <nav aria-label="روابط التذييل">
            <ul className="flex flex-wrap gap-x-7 gap-y-3">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="text-sm font-medium text-steel transition hover:text-accent">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="إنستغرام زجاج سكريت"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-steel transition hover:border-accent hover:text-accent"
            >
              <Instagram size={19} />
            </a>
            <a
              href="#/crm"
              aria-label="دخول لوحة إدارة العملاء"
              title="لوحة إدارة العملاء CRM"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-steel transition hover:border-accent hover:text-accent"
            >
              <LockKeyhole size={19} />
            </a>
            <a
              href={primaryChatLink()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={hasWhatsapp ? "محادثة واتساب مع زجاج سكريت" : "مراسلة زجاج سكريت عبر إنستغرام"}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-steel transition hover:border-accent hover:text-accent"
            >
              <MessageCircle size={19} />
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/8 pt-7 text-sm text-steel md:flex-row">
          <p>© {year} {SITE.orgName}. جميع الحقوق محفوظة.</p>
          <a
            href="#/crm"
            className="font-semibold text-steel transition hover:text-accent"
          >
            لوحة إدارة العملاء
          </a>
          <p className="flex items-center gap-2">
            تابع أحدث أعمالنا على إنستغرام
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="font-latin font-medium text-accent transition hover:text-ice"
            >
              {SITE.instagramHandle}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
