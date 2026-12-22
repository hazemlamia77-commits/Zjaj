/**
 * أنواع بيانات نظام إدارة علاقات العملاء (CRM) — زجاج سكريت الدمام
 *
 * التخزين الحالي محلي (localStorage) لنسخة العرض/التشغيل الأولي.
 * عند ربط خادم حقيقي لاحقًا يكفي استبدال دوال التخزين في store.ts
 * بنداءات API بنفس الأشكال، دون تغيير أي مكوّن.
 */

export const LEAD_STATUSES = [
  "جديد",
  "تم التواصل",
  "قياس / معاينة",
  "عرض سعر",
  "قيد التفاوض",
  "مكتمل",
  "ملغي",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_PRIORITIES = ["منخفضة", "متوسطة", "عالية"] as const;
export type LeadPriority = (typeof LEAD_PRIORITIES)[number];

export interface LeadNote {
  id: string;
  at: number;
  text: string;
}

export interface LeadHistoryEntry {
  at: number;
  text: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  service: string;
  city: string;
  details: string;
  status: LeadStatus;
  priority: LeadPriority;
  /** مصدر العميل المحتمل: نموذج الموقع، حاسبة عرض السعر، إدخال يدوي... */
  source: string;
  /** قيمة تقديرية يضبطها فريق المبيعات يدويًا (ريال) — اختيارية */
  estimatedValue: number | null;
  createdAt: number;
  updatedAt: number;
  notes: LeadNote[];
  history: LeadHistoryEntry[];
  /** بيانات تجريبية للعرض الأول — يمكن حذفها دفعة واحدة من الإعدادات */
  demo?: boolean;
}

export type AnalyticsEventType =
  | "calc_view"
  | "calc_started"
  | "calc_dimension_complete"
  | "calc_thickness"
  | "calc_finish"
  | "calc_service"
  | "calc_continue"
  | "lead_submitted"
  | "guide_thickness";

export interface AnalyticsEvent {
  id: string;
  type: AnalyticsEventType;
  at: number;
  meta?: {
    thickness?: number;
    finish?: string;
    service?: string;
    area?: number;
    weight?: number;
  };
  demo?: boolean;
}

/** ألوان شارات الحالات (سلاسل كاملة ليتعرف عليها Tailwind) */
export const STATUS_STYLES: Record<LeadStatus, string> = {
  جديد: "bg-sky-400/15 text-sky-300 border-sky-400/30",
  "تم التواصل": "bg-violet-400/15 text-violet-300 border-violet-400/30",
  "قياس / معاينة": "bg-amber-400/15 text-amber-300 border-amber-400/30",
  "عرض سعر": "bg-cyan-400/15 text-cyan-300 border-cyan-400/30",
  "قيد التفاوض": "bg-orange-400/15 text-orange-300 border-orange-400/30",
  مكتمل: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30",
  ملغي: "bg-rose-400/15 text-rose-300 border-rose-400/30",
};

export const PRIORITY_STYLES: Record<LeadPriority, string> = {
  منخفضة: "bg-white/5 text-steel border-white/15",
  متوسطة: "bg-amber-400/10 text-amber-200 border-amber-300/25",
  عالية: "bg-rose-400/15 text-rose-300 border-rose-400/30",
};
