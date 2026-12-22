/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ملف إعدادات الموقع المركزي — زجاج سكريت
 *  كل البيانات التجريبية الناقصة تُملأ هنا فقط، وسيظهرها الموقع تلقائيًا.
 *
 *  ⚠️  البيانات المؤكدة حاليًا:
 *      • اسم النشاط: زجاج سكريت
 *      • حساب إنستغرام: https://www.instagram.com/zujajsikrit0/
 *
 *  📝  البيانات المطلوبة من صاحب النشاط (اتركها فارغة "" حتى تتوفر —
 *      لن يعرض الموقع أي رقم أو عنوان مختلق):
 *      • whatsappNumber : رقم واتساب بصيغة دولية بدون "+" أو مسافات، مثال: "2010xxxxxxxx"
 *      • phoneDisplay   : رقم الهاتف كما يُعرض للزوار، مثال: "0100 000 0000"
 *      • email          : البريد الإلكتروني الرسمي (إن وُجد)
 *      • location       : المدينة / منطقة الخدمة، مثال: "القاهرة والجيزة"
 *      • workingHours   : مثال: "السبت – الخميس: 9 صباحًا – 9 مساءً"
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const SITE = {
  name: "زجاج سكريت",
  nameLatin: "ZUJJAJ SIKRIT",
  tagline: "أعمال الزجاج المقسّى السيكوريت",
  instagramUrl: "https://www.instagram.com/zujajsikrit0/",
  instagramHandle: "@zujajsikrit0",

  // ↓↓↓ تُملأ من صاحب النشاط عند توفرها (تبقى فارغة = لا تُعرض في الموقع) ↓↓↓
  whatsappNumber: "",
  phoneDisplay: "",
  email: "",
  location: "",
  workingHours: "",

  /**
   * صور المعرض الحالية صور معمارية توضيحية (Stock) لأن صور حساب إنستغرام
   * غير متاحة للجلب الآلي. عند استلام صور الأعمال الحقيقية:
   * 1) ضعها في مجلد public/images/projects/
   * 2) حدّث مساراتها في ملف src/data/content.ts
   * 3) غيّر النص التالي إلى "" لإخفاء ملاحظة الصور التوضيحية.
   */
  galleryNote:
    "صور المعرض توضيحية بصريًا بأسلوب الأعمال الزجاجية، وتُستبدل بصور التنفيذ الفعلية من حساب زجاج سكريت على إنستغرام.",
};

/** رابط واتساب مباشر (يُرجع null ما لم يُضبط رقم واتساب حقيقي في الإعدادات) */
export function whatsappLink(message?: string): string | null {
  const num = SITE.whatsappNumber.replace(/\D/g, "");
  if (!num) return null;
  const base = `https://wa.me/${num}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** رابط المحادثة الرئيسي: واتساب إن توفر الرقم، وإلا إنستغرام */
export function primaryChatLink(message?: string): string {
  return whatsappLink(message) ?? SITE.instagramUrl;
}

export const hasWhatsapp = SITE.whatsappNumber.trim().length > 0;
