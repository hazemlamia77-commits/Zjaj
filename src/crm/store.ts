import type {
  AnalyticsEvent,
  AnalyticsEventType,
  Lead,
  LeadPriority,
  LeadStatus,
} from "./types";
import { LEAD_STATUSES } from "./types";

/**
 * طبقة تخزين CRM (localStorage) — العملاء + أحداث تحليلات الحاسبات.
 * كل الدوال آمنة عند غياب التخزين (بيئات خاصة) ولا تُسقط الموقع أبدًا.
 */

const LEADS_KEY = "zjaj_crm_leads_v1";
const EVENTS_KEY = "zjaj_crm_events_v1";
const SEEDED_KEY = "zjaj_crm_seeded_v1";

function uid(): string {
  const c = globalThis.crypto as Crypto | undefined;
  if (c && "randomUUID" in c) return c.randomUUID();
  return `id-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* التخزين ممتلئ أو غير متاح — نتجاهل بصمت في واجهة الزائر */
  }
}

/* ─────────────── العملاء ─────────────── */

export function loadLeads(): Lead[] {
  return readJson<Lead[]>(LEADS_KEY, []);
}

export function saveLeads(leads: Lead[]): void {
  writeJson(LEADS_KEY, leads);
}

export interface NewLeadInput {
  name: string;
  phone: string;
  service: string;
  city?: string;
  details?: string;
  status?: LeadStatus;
  priority?: LeadPriority;
  source?: string;
  estimatedValue?: number | null;
}

export function createLead(input: NewLeadInput, demo = false): Lead {
  const now = Date.now();
  const lead: Lead = {
    id: uid(),
    name: input.name.trim(),
    phone: input.phone.trim(),
    service: input.service,
    city: input.city?.trim() ?? "",
    details: input.details?.trim() ?? "",
    status: input.status ?? "جديد",
    priority: input.priority ?? "متوسطة",
    source: input.source ?? "يدوي",
    estimatedValue: input.estimatedValue ?? null,
    createdAt: now,
    updatedAt: now,
    notes: [],
    history: [{ at: now, text: "تم إنشاء العميل" }],
    demo,
  };
  const leads = loadLeads();
  leads.unshift(lead);
  saveLeads(leads);
  return lead;
}

/** تحديث عميل مع تسجيل التغييرات الجوهرية في السجل الزمني */
export function updateLead(id: string, patch: Partial<Lead>): Lead[] {
  const leads = loadLeads();
  const now = Date.now();
  const next = leads.map((lead) => {
    if (lead.id !== id) return lead;
    const updated: Lead = { ...lead, ...patch, id: lead.id, updatedAt: now };
    const history = [...lead.history];
    if (patch.status && patch.status !== lead.status) {
      history.push({ at: now, text: `تغيّرت الحالة من «${lead.status}» إلى «${patch.status}»` });
    }
    updated.history = history;
    return updated;
  });
  saveLeads(next);
  return next;
}

export function deleteLead(id: string): Lead[] {
  const next = loadLeads().filter((l) => l.id !== id);
  saveLeads(next);
  return next;
}

export function addLeadNote(leadId: string, text: string): Lead[] {
  const leads = loadLeads();
  const now = Date.now();
  const note = { id: uid(), at: now, text: text.trim() };
  const next = leads.map((lead) =>
    lead.id === leadId
      ? { ...lead, notes: [...lead.notes, note], updatedAt: now }
      : lead,
  );
  saveLeads(next);
  return next;
}

/** تحويل رقم جوال سعودي/دولي إلى رابط واتساب */
export function phoneToWhatsApp(phone: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("966")) {
    // بالصيغة الدولية كما هو
  } else if (digits.startsWith("05") && digits.length === 10) {
    digits = `966${digits.slice(1)}`;
  } else if (digits.startsWith("5") && digits.length === 9) {
    digits = `966${digits}`;
  }
  return digits ? `https://wa.me/${digits}` : "#";
}

/* ─────────────── أحداث تحليلات الحاسبات ─────────────── */

export function loadEvents(): AnalyticsEvent[] {
  return readJson<AnalyticsEvent[]>(EVENTS_KEY, []);
}

function saveEvents(events: AnalyticsEvent[]): void {
  writeJson(EVENTS_KEY, events);
}

/** تسجيل حدث من الموقع العام (حاسبة عرض السعر / دليل السماكات / إرسال نموذج) */
export function trackEvent(
  type: AnalyticsEventType,
  meta?: AnalyticsEvent["meta"],
): void {
  try {
    ensureSeeded();
    const events = loadEvents();
    events.push({ id: uid(), type, at: Date.now(), meta });
    saveEvents(events);
  } catch {
    /* التحليلات لا يجب أن تكسر تجربة الزائر أبدًا */
  }
}

/* ─────────────── البيانات التجريبية الأولى ─────────────── */

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const DEMO_SERVICES_W = [
  "كبائن وحجرات دش زجاجية",
  "أبواب وفواصل زجاجية منزلقة",
  "درابزين وسلالم زجاجية",
  "فواصل وقواطع زجاجية داخلية",
  "واجهات ومداخل زجاجية",
  "مرايات على الطلب",
];

function seedLeads(now: number): Lead[] {
  const day = 24 * 60 * 60 * 1000;
  const mk = (
    name: string,
    phone: string,
    service: string,
    city: string,
    daysAgo: number,
    status: LeadStatus,
    priority: LeadPriority,
    value: number | null,
    details: string,
    src: string,
  ): Lead => {
    const at = now - daysAgo * day - Math.floor(Math.random() * 3600 * 1000);
    const history = [{ at, text: "تم إنشاء العميل" }];
    if (status !== "جديد") {
      history.push({ at: at + 5 * 3600 * 1000, text: `تغيّرت الحالة إلى «${status}»` });
    }
    return {
      id: uid(),
      name,
      phone,
      service,
      city,
      details,
      status,
      priority,
      source: src,
      estimatedValue: value,
      createdAt: at,
      updatedAt: at,
      notes: [],
      history,
      demo: true,
    };
  };

  return [
    mk("أبو فهد — فيلا حي الشاطئ", "0551234567", DEMO_SERVICES_W[1], "الدمام", 0, "جديد", "عالية", 14500, "باب منزلق بعرض 180 سم لصالة فيلا، يفضّل نظام تعليق مخفي.", "الموقع"),
    mk("سارة المطيري", "0569876543", DEMO_SERVICES_W[0], "الخبر", 1, "تم التواصل", "متوسطة", 6200, "كابينة دش زاوية 120×90 مع باب منزلق.", "حاسبة عرض السعر"),
    mk("مكتب الأفق الهندسي", "0138123456", DEMO_SERVICES_W[3], "الدمام", 3, "قياس / معاينة", "عالية", 38000, "فواصل مكاتب بإطارات سوداء — ثلاثة مكاتب.", "يدوي"),
    mk("خالد الشمري", "0507654321", DEMO_SERVICES_W[2], "الجبيل", 5, "عرض سعر", "متوسطة", 9100, "درابزين سلم داخلي بطول تقريبي 4 أمتار.", "الموقع"),
    mk("نورة القحطاني", "0543344556", DEMO_SERVICES_W[5], "الدمام", 7, "قيد التفاوض", "منخفضة", 2400, "مرآة حمّام 140×80 بإطار ذهبي.", "حاسبة عرض السعر"),
    mk("محل روائع للعطور", "0556677889", DEMO_SERVICES_W[4], "الخبر", 9, "مكتمل", "عالية", 22000, "واجهة محل زجاجية بعرض 6 أمتار مع بابين.", "يدوي"),
    mk("عبدالله الحربي", "0532211009", DEMO_SERVICES_W[0], "الظهران", 12, "مكتمل", "متوسطة", 5800, "تجديد كابينة دش قديمة بزجاج ساتان.", "الموقع"),
    mk("ريم الدوسري", "0561122334", DEMO_SERVICES_W[1], "الدمام", 16, "مكتمل", "منخفضة", 7300, "فواصل منزلقة بين صالتين.", "حاسبة عرض السعر"),
  ];
}

function seedEvents(now: number): AnalyticsEvent[] {
  const rand = seededRandom(20261222);
  const events: AnalyticsEvent[] = [];
  const dayMs = 24 * 60 * 60 * 1000;
  const thicknesses = [6, 8, 10, 12];
  const thicknessW = [0.15, 0.35, 0.35, 0.15];
  const finishes = ["شفاف نقي", "ساتان (مُصنفر للخصوصية)", "ملوّن / عاكس"];
  const finishW = [0.6, 0.25, 0.15];

  const pick = <T,>(items: T[], weights: number[]): T => {
    let r = rand();
    for (let i = 0; i < items.length; i++) {
      r -= weights[i];
      if (r <= 0) return items[i];
    }
    return items[items.length - 1];
  };

  for (let d = 13; d >= 0; d--) {
    const dayStart = now - d * dayMs;
    const views = 9 + Math.floor(rand() * 16);
    const push = (
      type: AnalyticsEventType,
      frac: number,
      withMeta: boolean,
    ) => {
      for (let i = 0; i < views; i++) {
        if (rand() > frac) continue;
        const at = dayStart - Math.floor(rand() * dayMs * 0.6);
        const thickness = pick(thicknesses, thicknessW);
        const meta = withMeta
          ? {
              thickness,
              finish: pick(finishes, finishW),
              service: DEMO_SERVICES_W[Math.floor(rand() * DEMO_SERVICES_W.length)],
              area: Math.round((0.5 + rand() * 3.5) * 100) / 100,
            }
          : undefined;
        events.push({ id: uid(), type, at, meta, demo: true });
      }
    };
    push("calc_view", 1, false);
    push("calc_started", 0.62, true);
    push("calc_dimension_complete", 0.44, true);
    push("calc_thickness", 0.3, true);
    push("calc_continue", 0.36, true);
    push("lead_submitted", 0.24, true);
    // تفاعلات دليل السماكات
    const guide = Math.floor(rand() * 10);
    for (let i = 0; i < guide; i++) {
      events.push({
        id: uid(),
        type: "guide_thickness",
        at: dayStart - Math.floor(rand() * dayMs * 0.6),
        meta: { thickness: pick(thicknesses, thicknessW) },
        demo: true,
      });
    }
  }
  return events.sort((a, b) => a.at - b.at);
}

/** حقن البيانات التجريبية مرة واحدة (عند أول فتح للنظام أو عند أول حدث من الموقع) */
export function ensureSeeded(): void {
  try {
    if (localStorage.getItem(SEEDED_KEY) === "1") return;
    localStorage.setItem(SEEDED_KEY, "1");
    const now = Date.now();
    if (loadLeads().length === 0) saveLeads(seedLeads(now));
    if (loadEvents().length === 0) saveEvents(seedEvents(now));
  } catch {
    /* تجاهل */
  }
}

/** إعادة حقن البيانات التجريبية يدويًا من الإعدادات */
export function restoreDemoData(): void {
  try {
    localStorage.removeItem(SEEDED_KEY);
  } catch {
    /* تجاهل */
  }
  const now = Date.now();
  saveLeads([...loadLeads().filter((l) => !l.demo), ...seedLeads(now)]);
  saveEvents([...loadEvents().filter((e) => !e.demo), ...seedEvents(now)]);
  try {
    localStorage.setItem(SEEDED_KEY, "1");
  } catch {
    /* تجاهل */
  }
}

/** حذف البيانات التجريبية فقط مع إبقاء الحقيقية */
export function clearDemoData(): void {
  saveLeads(loadLeads().filter((l) => !l.demo));
  saveEvents(loadEvents().filter((e) => !e.demo));
  try {
    localStorage.setItem(SEEDED_KEY, "1"); // لا نحقنها مجددًا تلقائيًا
  } catch {
    /* تجاهل */
  }
}

export function clearAllLeads(): void {
  saveLeads([]);
}

export function clearAllEvents(): void {
  saveEvents([]);
}

/* ─────────────── التصدير ─────────────── */

function csvCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function leadsToCsv(leads: Lead[]): string {
  const header = [
    "الاسم",
    "الجوال",
    "الخدمة",
    "المدينة",
    "الحالة",
    "الأولوية",
    "المصدر",
    "القيمة التقديرية (ر.س)",
    "تاريخ الإنشاء",
    "التفاصيل",
    "ملاحظات",
  ];
  const rows = leads.map((l) => [
    l.name,
    l.phone,
    l.service,
    l.city,
    l.status,
    l.priority,
    l.source,
    l.estimatedValue ?? "",
    new Date(l.createdAt).toLocaleString("ar"),
    l.details,
    l.notes.map((n) => n.text).join(" | "),
  ]);
  return [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\n");
}

export function downloadTextFile(filename: string, content: string, mime = "text/plain"): void {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export { LEAD_STATUSES };
