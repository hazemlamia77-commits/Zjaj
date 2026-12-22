import { useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  Download,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Search,
  Send,
  StickyNote,
  Trash2,
  X,
} from "lucide-react";
import type { Lead, LeadPriority, LeadStatus } from "./types";
import { LEAD_PRIORITIES, LEAD_STATUSES, PRIORITY_STYLES, STATUS_STYLES } from "./types";
import {
  downloadTextFile,
  leadsToCsv,
  phoneToWhatsApp,
  type NewLeadInput,
} from "./store";
import { SERVICES } from "../data/content";
import { SITE } from "../config/site";

const SERVICE_OPTIONS = [...SERVICES.map((s) => s.title), "عمل آخر / استشارة"];

function fmtDate(ts: number): string {
  return new Date(ts).toLocaleDateString("ar", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

interface LeadsProps {
  leads: Lead[];
  onCreate: (input: NewLeadInput) => void;
  onUpdate: (id: string, patch: Partial<Lead>) => void;
  onDelete: (id: string) => void;
  onAddNote: (leadId: string, text: string) => void;
}

type ModalState = { mode: "add" } | { mode: "edit"; lead: Lead } | null;

export default function Leads({ leads, onCreate, onUpdate, onDelete, onAddNote }: LeadsProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("الكل");
  const [priorityFilter, setPriorityFilter] = useState<string>("الكل");
  const [modal, setModal] = useState<ModalState>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== "الكل" && l.status !== statusFilter) return false;
      if (priorityFilter !== "الكل" && l.priority !== priorityFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.phone.includes(q) ||
        l.service.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q)
      );
    });
  }, [leads, search, statusFilter, priorityFilter]);

  // النسخة الأحدث من العميل الجاري تعديله (حتى تظهر الملاحظات فورًا)
  const editingLead: Lead | null =
    modal && modal.mode === "edit"
      ? leads.find((l) => l.id === modal.lead.id) ?? modal.lead
      : null;

  const exportCsv = () => {
    downloadTextFile(
      `zjaj-leads-${new Date().toISOString().slice(0, 10)}.csv`,
      `\uFEFF${leadsToCsv(filtered)}`,
      "text/csv",
    );
  };

  const handleDelete = (lead: Lead) => {
    if (window.confirm(`حذف العميل «${lead.name}» نهائيًا من النظام؟ لا يمكن التراجع.`)) {
      onDelete(lead.id);
    }
  };

  return (
    <div>
      {/* شريط الأدوات */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1">
          <Search size={18} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-steel" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث بالاسم أو الجوال أو الخدمة أو المدينة…"
            className="field pr-10"
            aria-label="بحث في العملاء"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="field w-auto"
          aria-label="تصفية حسب الحالة"
        >
          <option value="الكل">كل الحالات</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="field w-auto"
          aria-label="تصفية حسب الأولوية"
        >
          <option value="الكل">كل الأولويات</option>
          {LEAD_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              أولوية {p}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-paper transition hover:border-accent hover:text-accent"
        >
          <Download size={17} aria-hidden="true" />
          تصدير CSV
        </button>
        <button
          type="button"
          onClick={() => setModal({ mode: "add" })}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-[#07333f] transition hover:-translate-y-0.5 hover:bg-ice"
        >
          <Plus size={18} aria-hidden="true" />
          عميل جديد
        </button>
      </div>

      <p className="mb-4 text-sm text-steel" role="status">
        عرض {filtered.length} من أصل {leads.length} عميل محتمل
      </p>

      {/* الجدول */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 px-6 py-16 text-center">
          <p className="text-lg font-semibold text-paper">لا توجد نتائج مطابقة</p>
          <p className="mt-2 text-sm text-steel">جرّب تغيير كلمة البحث أو الفلاتر، أو أضف عميلًا جديدًا يدويًا.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-panel/80">
          <table className="min-w-[56rem] w-full text-right text-sm">
            <thead>
              <tr className="border-b border-white/10 text-steel">
                <th className="px-5 py-4 font-semibold">العميل</th>
                <th className="px-5 py-4 font-semibold">الخدمة</th>
                <th className="px-5 py-4 font-semibold">المدينة</th>
                <th className="px-5 py-4 font-semibold">الحالة</th>
                <th className="px-5 py-4 font-semibold">الأولوية</th>
                <th className="px-5 py-4 font-semibold">التاريخ</th>
                <th className="px-5 py-4 font-semibold">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((lead) => (
                <tr key={lead.id} className="border-b border-white/5 transition hover:bg-white/[0.03]">
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => setModal({ mode: "edit", lead })}
                      className="text-right font-bold text-paper transition hover:text-accent"
                      aria-label={`فتح ملف العميل ${lead.name}`}
                    >
                      {lead.name}
                    </button>
                    <span className="mt-0.5 flex items-center gap-1.5 text-xs text-steel">
                      <span dir="ltr" className="font-latin">
                        {lead.phone}
                      </span>
                      <span aria-hidden="true">•</span>
                      {lead.source}
                      {lead.demo && <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px]">تجريبي</span>}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-[#d7e5ea]">{lead.service}</td>
                  <td className="px-5 py-4 text-steel">{lead.city || "—"}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_STYLES[lead.status]}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold ${PRIORITY_STYLES[lead.priority]}`}>
                      {lead.priority}
                    </span>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-steel">{fmtDate(lead.createdAt)}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5">
                      <a
                        href={phoneToWhatsApp(lead.phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`مراسلة ${lead.name} عبر واتساب`}
                        title="واتساب"
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366]/15 text-[#4ce07f] transition hover:bg-[#25D366] hover:text-white"
                      >
                        <MessageCircle size={17} />
                      </a>
                      <a
                        href={`tel:${lead.phone.replace(/\s/g, "")}`}
                        aria-label={`اتصال بـ ${lead.name}`}
                        title="اتصال"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-steel transition hover:border-accent hover:text-accent"
                      >
                        <Phone size={16} />
                      </a>
                      <button
                        type="button"
                        onClick={() => setModal({ mode: "edit", lead })}
                        aria-label={`تعديل بيانات ${lead.name}`}
                        title="تعديل / ملاحظات"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-steel transition hover:border-accent hover:text-accent"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(lead)}
                        aria-label={`حذف ${lead.name}`}
                        title="حذف"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-steel transition hover:border-rose-400 hover:text-rose-300"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* نافذة إضافة/تعديل */}
      <AnimatePresence>
        {modal && (
          <LeadModal
            key={modal.mode === "edit" ? modal.lead.id : "new"}
            lead={editingLead}
            onClose={() => setModal(null)}
            onCreate={onCreate}
            onUpdate={onUpdate}
            onAddNote={onAddNote}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

interface LeadModalProps {
  lead: Lead | null;
  onClose: () => void;
  onCreate: (input: NewLeadInput) => void;
  onUpdate: (id: string, patch: Partial<Lead>) => void;
  onAddNote: (leadId: string, text: string) => void;
}

export function LeadModal({ lead, onClose, onCreate, onUpdate, onAddNote }: LeadModalProps) {
  const isNew = lead === null;
  const [name, setName] = useState(lead?.name ?? "");
  const [phone, setPhone] = useState(lead?.phone ?? "");
  const [service, setService] = useState(lead?.service ?? SERVICE_OPTIONS[0]);
  const [city, setCity] = useState(lead?.city ?? "");
  const [status, setStatus] = useState<LeadStatus>(lead?.status ?? "جديد");
  const [priority, setPriority] = useState<LeadPriority>(lead?.priority ?? "متوسطة");
  const [value, setValue] = useState(lead?.estimatedValue?.toString() ?? "");
  const [details, setDetails] = useState(lead?.details ?? "");
  const [noteText, setNoteText] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setFormError("فضلًا أدخل اسم العميل.");
    if (phone.replace(/\D/g, "").length < 9) return setFormError("فضلًا أدخل رقم جوال صحيحًا (9 أرقام على الأقل).");
    setFormError(null);
    const estimatedValue = value.trim() ? Number(value) : null;
    if (isNew) {
      onCreate({
        name,
        phone,
        service,
        city,
        details,
        status,
        priority,
        source: "يدوي",
        estimatedValue: Number.isFinite(estimatedValue) ? estimatedValue : null,
      });
    } else {
      onUpdate(lead.id, {
        name: name.trim(),
        phone: phone.trim(),
        service,
        city: city.trim(),
        details: details.trim(),
        status,
        priority,
        estimatedValue: Number.isFinite(estimatedValue) ? estimatedValue : null,
      });
    }
    onClose();
  };

  const saveNote = () => {
    if (!lead || !noteText.trim()) return;
    onAddNote(lead.id, noteText);
    setNoteText("");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/80 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? "إضافة عميل جديد" : `ملف العميل ${lead.name}`}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-white/12 bg-coal p-6 sm:rounded-3xl md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-paper">
              {isNew ? "عميل محتمل جديد" : lead.name}
            </h3>
            <p className="mt-1 text-sm text-steel">
              {isNew
                ? "أضف بيانات العميل وسيظهر فورًا في لوحة المتابعة وخط الأنابيب."
                : `أُنشئ في ${fmtDate(lead.createdAt)} — المصدر: ${lead.source}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-steel transition hover:border-accent hover:text-accent"
          >
            <X size={19} />
          </button>
        </div>

        {!isNew && (
          <div className="mb-6 flex flex-wrap gap-2.5">
            <a
              href={phoneToWhatsApp(lead.phone)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#1eb85a]"
            >
              <MessageCircle size={17} aria-hidden="true" />
              مراسلة واتساب
            </a>
            <a
              href={`tel:${lead.phone.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-paper transition hover:border-accent hover:text-accent"
            >
              <Phone size={16} aria-hidden="true" />
              اتصال هاتفي
            </a>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/12 px-4 py-2.5 text-sm text-steel">
              <CalendarDays size={16} aria-hidden="true" />
              آخر تحديث: {fmtDate(lead.updatedAt)}
            </span>
          </div>
        )}

        <form onSubmit={submit} noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="lf-name" className="mb-1.5 block text-sm font-semibold text-paper">اسم العميل *</label>
              <input id="lf-name" className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="الاسم أو المنشأة" />
            </div>
            <div>
              <label htmlFor="lf-phone" className="mb-1.5 block text-sm font-semibold text-paper">رقم الجوال *</label>
              <input id="lf-phone" className="field text-left font-latin" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="05xxxxxxxx" inputMode="tel" />
            </div>
            <div>
              <label htmlFor="lf-service" className="mb-1.5 block text-sm font-semibold text-paper">الخدمة المطلوبة</label>
              <select id="lf-service" className="field" value={service} onChange={(e) => setService(e.target.value)}>
                {SERVICE_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
                {!SERVICE_OPTIONS.includes(service) && <option value={service}>{service}</option>}
              </select>
            </div>
            <div>
              <label htmlFor="lf-city" className="mb-1.5 block text-sm font-semibold text-paper">المدينة</label>
              <input id="lf-city" className="field" value={city} onChange={(e) => setCity(e.target.value)} placeholder="مثال: الدمام" />
            </div>
            <div>
              <label htmlFor="lf-status" className="mb-1.5 block text-sm font-semibold text-paper">الحالة</label>
              <select id="lf-status" className="field" value={status} onChange={(e) => setStatus(e.target.value as LeadStatus)}>
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="lf-priority" className="mb-1.5 block text-sm font-semibold text-paper">الأولوية</label>
              <select id="lf-priority" className="field" value={priority} onChange={(e) => setPriority(e.target.value as LeadPriority)}>
                {LEAD_PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="lf-value" className="mb-1.5 block text-sm font-semibold text-paper">
                القيمة التقديرية للطلب (ر.س) <span className="font-normal text-steel">— اختيارية، يضعها فريق البيع</span>
              </label>
              <input id="lf-value" type="number" min="0" inputMode="decimal" className="field text-left font-latin" dir="ltr" value={value} onChange={(e) => setValue(e.target.value)} placeholder="0" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="lf-details" className="mb-1.5 block text-sm font-semibold text-paper">تفاصيل الطلب</label>
              <textarea id="lf-details" rows={3} className="field resize-none leading-7" value={details} onChange={(e) => setDetails(e.target.value)} placeholder="أبعاد الفتحة، نوع النظام (منزلق/مفصلي)، أي متطلبات خاصة…" />
            </div>
          </div>

          {formError && (
            <p className="mt-4 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200" role="alert">
              {formError}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button type="submit" className="rounded-full bg-accent px-7 py-3 text-sm font-bold text-[#07333f] transition hover:-translate-y-0.5 hover:bg-ice">
              {isNew ? "إضافة العميل" : "حفظ التعديلات"}
            </button>
            <button type="button" onClick={onClose} className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-paper transition hover:border-accent hover:text-accent">
              إلغاء
            </button>
          </div>
        </form>

        {/* الملاحظات والسجل — للعملاء المسجلين */}
        {!isNew && (
          <div className="mt-9 border-t border-white/10 pt-7">
            <h4 className="flex items-center gap-2 text-base font-bold text-paper">
              <StickyNote size={18} className="text-accent" aria-hidden="true" />
              ملاحظات المتابعة
            </h4>
            {lead.notes.length === 0 ? (
              <p className="mt-3 text-sm text-steel">لا توجد ملاحظات بعد. أضف أول ملاحظة: نتيجة المكالمة، موعد القياس، ملاحظات السعر…</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {[...lead.notes].reverse().map((note) => (
                  <li key={note.id} className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
                    <p className="text-sm leading-7 text-[#d7e5ea]">{note.text}</p>
                    <p className="mt-1 text-xs text-steel">{fmtDate(note.at)}</p>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex gap-2.5">
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && saveNote()}
                placeholder="اكتب ملاحظة جديدة واضغط إضافة…"
                className="field flex-1"
                aria-label="نص ملاحظة جديدة"
              />
              <button
                type="button"
                onClick={saveNote}
                disabled={!noteText.trim()}
                className="inline-flex items-center gap-2 rounded-full bg-accent/90 px-5 text-sm font-bold text-[#07333f] transition hover:bg-ice disabled:opacity-40"
              >
                <Send size={15} aria-hidden="true" />
                إضافة
              </button>
            </div>

            <h5 className="mt-8 text-sm font-bold text-paper">السجل الزمني</h5>
            <ul className="mt-3 space-y-2 border-r-2 border-white/10 pr-4">
              {[...lead.history].reverse().map((h, i) => (
                <li key={i} className="relative text-sm text-steel">
                  <span aria-hidden="true" className="absolute -right-[1.35rem] top-1.5 h-2 w-2 rounded-full bg-accent" />
                  <span className="font-medium text-[#d7e5ea]">{h.text}</span>
                  <span className="mr-2 text-xs">{fmtDate(h.at)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs text-steel">
              بيانات التواصل الرسمية للمؤسسة: {SITE.orgName} — {SITE.phoneDisplay}
            </p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
