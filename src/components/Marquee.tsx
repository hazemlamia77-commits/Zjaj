import { MARQUEE_ITEMS } from "../data/content";

function Diamond() {
  return (
    <svg width="9" height="9" viewBox="0 0 10 10" aria-hidden="true" className="mx-7 shrink-0 self-center">
      <rect x="2" y="2" width="6" height="6" transform="rotate(45 5 5)" fill="#79c9dd" />
    </svg>
  );
}

/** شريط متحرك بأسماء الخدمات أسفل البطل مباشرة */
export default function Marquee() {
  const row = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-coal py-4" dir="ltr">
      <div className="marquee-track flex w-max">
        {[0, 1].map((half) => (
          <div key={half} className="flex items-center" aria-hidden={half === 1}>
            {row.map((item, i) => (
              <span key={`${half}-${i}`} className="flex items-center whitespace-nowrap">
                <span className="text-base font-semibold text-[#cfdde4]">{item}</span>
                <Diamond />
              </span>
            ))}
          </div>
        ))}
      </div>
      {/* تدرّج عند الحواف */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-l from-transparent to-coal" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-r from-transparent to-coal" />
    </div>
  );
}
