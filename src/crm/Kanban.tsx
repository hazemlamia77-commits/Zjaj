import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";
import type { Lead, LeadStatus } from "./types";
import { LEAD_STATUSES, PRIORITY_STYLES } from "./types";
import { phoneToWhatsApp } from "./store";

const PIPELINE: LeadStatus[] = LEAD_STATUSES.filter((s) => s !== "ملغي");

interface KanbanProps {
  leads: Lead[];
  onMove: (id: string, status: LeadStatus) => void;
  onOpen: (lead: Lead) => void;
}

function fmtDate(ts: number): string {
  return new Date(ts).toLocaleDateString("ar", { day: "numeric", month: "short" });
}

function LeadCard({
  lead,
  stageIndex,
  onMove,
  onOpen,
}: {
  lead: Lead;
  stageIndex: number;
  onMove: (id: string, status: LeadStatus) => void;
  onOpen: (lead: Lead) => void;
}) {
  const prevStatus = PIPELINE[stageIndex - 1];
  const nextStatus = PIPELINE[stageIndex + 1];
  return (
    <li className="rounded-xl border border-white/10 bg-coal/80 p-4 transition hover:border-accent/40">
      <button
        type="button"
        onClick={() => onOpen(lead)}
        className="w-full text-right font-bold text-paper transition hover:text-accent"
      >
        {lead.name}
      </button>
      <p className="mt-1 text-[13px] text-steel">{lead.service}</p>
      <p className="mt-0.5 text-[13px] text-steel">
        {lead.city || "بدون مدينة"} — {fmtDate(lead.createdAt)}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span
          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${PRIORITY_STYLES[lead.priority]}`}
        >
          أولوية {lead.priority}
        </span>
        {lead.estimatedValue ? (
          <span className="rounded-full bg-emerald-400/10 px-2.5 py-0.5 font-latin text-[11px] font-semibold text-emerald-300">
            {lead.estimatedValue.toLocaleString("en")} ر.س
          </span>
        ) : null}
        <a
          href={phoneToWhatsApp(lead.phone)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`واتساب ${lead.name}`}
          className="mr-auto flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366]/15 text-[#4ce07f] transition hover:bg-[#25D366] hover:text-white"
        >
          <MessageCircle size={15} />
        </a>
      </div>
      <div className="mt-3.5 flex items-center justify-between border-t border-white/10 pt-3">
        <button
          type="button"
          disabled={!prevStatus}
          onClick={() => prevStatus && onMove(lead.id, prevStatus)}
          aria-label={prevStatus ? `إرجاع ${lead.name} إلى مرحلة ${prevStatus}` : "لا توجد مرحلة سابقة"}
          className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-steel transition enabled:hover:border-accent enabled:hover:text-accent disabled:opacity-30"
        >
          <ArrowRight size={14} aria-hidden="true" />
          السابقة
        </button>
        <button
          type="button"
          disabled={!nextStatus}
          onClick={() => nextStatus && onMove(lead.id, nextStatus)}
          aria-label={nextStatus ? `تقديم ${lead.name} إلى مرحلة ${nextStatus}` : "هذه آخر مرحلة"}
          className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-3 py-1.5 text-xs font-bold text-accent transition enabled:hover:bg-accent enabled:hover:text-[#07333f] disabled:opacity-30"
        >
          المرحلة التالية
          <ArrowLeft size={14} aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

/** خط أنابيب مبيعات: أعمدة حسب الحالة مع تنقّل بين المراحل */
export default function Kanban({ leads, onMove, onOpen }: KanbanProps) {
  const cancelled = leads.filter((l) => l.status === "ملغي");

  return (
    <div>
      <p className="mb-5 text-sm leading-6 text-steel">
        انقل كل عميل بين مراحل خط المبيعات بأزرار الأسهم داخل بطاقته — باتجاه القراءة العربية
        من «جديد» حتى «مكتمل». انقر اسم العميل لفتح ملفه الكامل وملاحظاته.
      </p>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {PIPELINE.map((status, idx) => {
          const columnLeads = leads.filter((l) => l.status === status);
          return (
            <section
              key={status}
              aria-label={`مرحلة ${status} — ${columnLeads.length} عميل`}
              className="w-72 shrink-0 rounded-2xl border border-white/10 bg-panel/70 p-4"
            >
              <header className="mb-4 flex items-center justify-between">
                <h3 className="font-bold text-paper">{status}</h3>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-latin text-xs font-semibold text-steel">
                  {columnLeads.length}
                </span>
              </header>
              {columnLeads.length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/10 px-3 py-6 text-center text-xs text-steel">
                  لا عملاء في هذه المرحلة
                </p>
              ) : (
                <ul className="space-y-3">
                  {columnLeads.map((lead) => (
                    <LeadCard
                      key={lead.id}
                      lead={lead}
                      stageIndex={idx}
                      onMove={onMove}
                      onOpen={onOpen}
                    />
                  ))}
                </ul>
              )}
            </section>
          );
        })}

        <section
          aria-label={`مرحلة ملغي — ${cancelled.length} عميل`}
          className="w-60 shrink-0 rounded-2xl border border-rose-400/20 bg-rose-400/[0.04] p-4"
        >
          <header className="mb-4 flex items-center justify-between">
            <h3 className="font-bold text-rose-300">ملغي</h3>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-latin text-xs font-semibold text-steel">
              {cancelled.length}
            </span>
          </header>
          {cancelled.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/10 px-3 py-6 text-center text-xs text-steel">
              لا توجد طلبات ملغية
            </p>
          ) : (
            <ul className="space-y-3">
              {cancelled.map((lead) => (
                <li key={lead.id} className="rounded-xl border border-white/10 bg-coal/80 p-4">
                  <button
                    type="button"
                    onClick={() => onOpen(lead)}
                    className="w-full text-right font-bold text-paper transition hover:text-accent"
                  >
                    {lead.name}
                  </button>
                  <p className="mt-1 text-[13px] text-steel">{lead.service}</p>
                  <button
                    type="button"
                    onClick={() => onMove(lead.id, "جديد")}
                    className="mt-3 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-steel transition hover:border-accent hover:text-accent"
                  >
                    إعادة فتح كعميل جديد
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
