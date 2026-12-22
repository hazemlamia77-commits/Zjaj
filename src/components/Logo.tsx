import { SITE } from "../config/site";

/** شعار زجاجي هندسي: أربعة أوجه بلّورية داخل إطار */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="شعار زجاج سكريت"
      className="shrink-0"
    >
      <rect x="2" y="2" width="60" height="60" rx="12" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
      <path d="M20 12 L44 12 L32 32 Z" fill="#79c9dd" fillOpacity="0.9" />
      <path d="M20 12 L32 32 L20 52 Z" fill="#79c9dd" fillOpacity="0.45" />
      <path d="M44 12 L32 32 L44 52 Z" fill="#e8f4f7" fillOpacity="0.95" />
      <path d="M20 52 L32 32 L44 52 Z" fill="#79c9dd" fillOpacity="0.65" />
    </svg>
  );
}

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <a href="#home" className="group flex items-center gap-3" aria-label={`${SITE.name} — الرئيسية`}>
      <LogoMark size={compact ? 36 : 42} />
      <span className="leading-tight">
        <span className="block text-lg font-bold text-paper transition-colors group-hover:text-accent">
          {SITE.name}
        </span>
        <span className="block font-latin text-[9px] font-medium uppercase tracking-[0.32em] text-steel">
          {SITE.nameLatin}
        </span>
      </span>
    </a>
  );
}
