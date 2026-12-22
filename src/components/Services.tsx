import { ArrowLeft } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { SERVICES, type Service } from "../data/content";

interface ServicesProps {
  onOrder: (serviceTitle: string) => void;
}

function ServiceCard({ service, index, onOrder }: { service: Service; index: number; onOrder: (t: string) => void }) {
  const Icon = service.icon;
  return (
    <Reveal delay={(index % 3) * 0.1} className="h-full">
      <article className="group flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-white/10 bg-panel transition-all duration-500 hover:-translate-y-1.5 hover:border-accent/40 hover:shadow-[0_24px_55px_rgba(0,0,0,0.45)]">
        <div className="relative h-52 overflow-hidden">
          <img
            src={service.image}
            alt={service.imageAlt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-panel via-transparent to-transparent"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-xl border border-white/25 bg-white/12 text-accent backdrop-blur-md transition group-hover:bg-accent group-hover:text-[#07333f]"
          >
            <Icon size={21} />
          </span>
        </div>

        <div className="flex flex-1 flex-col p-6">
          <h3 className="text-xl font-bold text-paper">{service.title}</h3>
          <p className="mt-1 text-sm font-medium text-accent">{service.short}</p>
          <p className="mt-3 flex-1 text-[0.95rem] leading-7 text-steel">{service.description}</p>
          <button
            type="button"
            onClick={() => onOrder(service.title)}
            className="group/btn mt-5 inline-flex w-fit items-center gap-2 text-sm font-bold text-accent transition hover:text-ice"
            aria-label={`اطلب عرض سعر لخدمة ${service.title}`}
          >
            اطلب عرض سعر لهذه الخدمة
            <ArrowLeft size={17} className="transition-transform group-hover/btn:-translate-x-1" aria-hidden="true" />
          </button>
        </div>
      </article>
    </Reveal>
  );
}

export default function Services({ onOrder }: ServicesProps) {
  return (
    <section id="services" className="blueprint relative bg-coal py-24 md:py-32" aria-label="خدماتنا">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/3 h-80 w-80 rounded-full bg-accent/10 blur-[110px]"
      />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            dark
            kicker="خدماتنا"
            title="أعمال زجاجية لكل مساحة في مبناك"
            subtitle="من واجهة المحل إلى كابينة الدش — كل قطعة تُنفّذ بالسيكوريت المقسّى على أبعاد فتحتك، بالسماكة والإكسسوارات المناسبة لاستخدامها."
          />
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s, i) => (
            <ServiceCard key={s.id} service={s} index={i} onOrder={onOrder} />
          ))}
        </div>
      </div>
    </section>
  );
}
