import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  KeyRound,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserCog,
} from "lucide-react";
import {
  getAuthConfig,
  hashPassword,
  passwordStrength,
  updateCredentials,
  verifyCredentials,
} from "./auth";
import {
  clearAllEvents,
  clearAllLeads,
  clearDemoData,
  downloadTextFile,
  leadsToCsv,
  loadEvents,
  loadLeads,
  restoreDemoData,
} from "./store";
import { eventsToCsv } from "./analytics";
import { Panel } from "./charts";

interface SettingsProps {
  username: string;
  onDataChanged: () => void;
  onCredsChanged: (username: string) => void;
}

function StrengthMeter({ password }: { password: string }) {
  const score = passwordStrength(password);
  const labels = ["ضعيفة جدًا", "ضعيفة", "متوسطة", "قوية", "قوية جدًا"];
  const colors = ["#fb7185", "#fb7185", "#fbbf24", "#79c9dd", "#34d399"];
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="h-1.5 flex-1 rounded-full transition-colors"
            style={{ background: i < score ? colors[score] : "rgba(255,255,255,0.12)" }}
          />
        ))}
      </div>
      <p className="mt-1.5 text-xs text-steel">
        قوة كلمة المرور: <span style={{ color: colors[score] }}>{password ? labels[score] : "—"}</span>
        {" "}— يُفضّل ١٢ حرفًا على الأقل مع أحرف كبيرة وأرقام ورموز.
      </p>
    </div>
  );
}

export default function Settings({ username, onDataChanged, onCredsChanged }: SettingsProps) {
  const [newUsername, setNewUsername] = useState(username);
  const [currentPwUser, setCurrentPwUser] = useState("");
  const [currentPw, setCurrentPw] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [userMsg, setUserMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [dataMsg, setDataMsg] = useState<string | null>(null);

  const flash = (setter: (v: { ok: boolean; text: string } | null) => void, ok: boolean, text: string) => {
    setter({ ok, text });
    window.setTimeout(() => setter(null), 6000);
  };

  const handleUsername = async (e: FormEvent) => {
    e.preventDefault();
    const target = newUsername.trim();
    if (target.length < 3) return flash(setUserMsg, false, "اسم المستخدم يجب أن يكون ٣ أحرف على الأقل.");
    const current = getAuthConfig().username;
    if (!(await verifyCredentials(current, currentPwUser))) {
      return flash(setUserMsg, false, "كلمة المرور الحالية غير صحيحة.");
    }
    updateCredentials(target, getAuthConfig().passwordHash);
    onCredsChanged(target);
    setCurrentPwUser("");
    flash(setUserMsg, true, `تم تحديث اسم المستخدم إلى «${target}». سجّل الدخول به في المرة القادمة.`);
  };

  const handlePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!(await verifyCredentials(getAuthConfig().username, currentPw))) {
      return flash(setPwMsg, false, "كلمة المرور الحالية غير صحيحة.");
    }
    if (newPassword.length < 8) return flash(setPwMsg, false, "كلمة المرور الجديدة قصيرة — ٨ أحرف على الأقل (١٢ أفضل).");
    if (newPassword !== confirmPassword) return flash(setPwMsg, false, "تأكيد كلمة المرور غير مطابق.");
    updateCredentials(getAuthConfig().username, await hashPassword(newPassword));
    setCurrentPw("");
    setNewPassword("");
    setConfirmPassword("");
    flash(setPwMsg, true, "تم تغيير كلمة المرور بنجاح. استخدمها في تسجيل الدخول القادم.");
  };

  const notice = (msg: { ok: boolean; text: string } | null) =>
    msg ? (
      <p
        role="alert"
        className={`mt-4 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm leading-6 ${
          msg.ok
            ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
            : "border-rose-400/30 bg-rose-400/10 text-rose-200"
        }`}
      >
        {msg.ok ? <CheckCircle2 size={17} className="mt-0.5 shrink-0" aria-hidden="true" /> : <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />}
        {msg.text}
      </p>
    ) : null;

  const exportAll = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      leads: loadLeads(),
      calculatorEvents: loadEvents(),
    };
    downloadTextFile(`zjaj-crm-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload, null, 2), "application/json");
    setDataMsg("تم تنزيل نسخة احتياطية كاملة بصيغة JSON.");
  };

  const exportLeads = () => {
    downloadTextFile(`zjaj-leads-all.csv`, `\uFEFF${leadsToCsv(loadLeads())}`, "text/csv");
    setDataMsg("تم تنزيل كل العملاء بصيغة CSV (تفتح في Excel).");
  };

  const exportEvents = () => {
    downloadTextFile(`zjaj-calculator-events-all.csv`, `\uFEFF${eventsToCsv(loadEvents())}`, "text/csv");
    setDataMsg("تم تنزيل كل أحداث الحاسبات بصيغة CSV.");
  };

  const doRestoreDemo = () => {
    restoreDemoData();
    onDataChanged();
    setDataMsg("تمت استعادة البيانات التجريبية (عملاء وأحداث حاسبة لآخر ١٤ يومًا).");
  };

  const doClearDemo = () => {
    if (!window.confirm("حذف البيانات التجريبية فقط؟ ستبقى البيانات الحقيقية المدخلة من الموقع كما هي.")) return;
    clearDemoData();
    onDataChanged();
    setDataMsg("تم حذف البيانات التجريبية. بقيت بياناتك الحقيقية كما هي.");
  };

  const doClearLeads = () => {
    if (!window.confirm("تحذير: حذف كل العملاء نهائيًا من النظام؟ يُنصح بتصدير نسخة احتياطية أولًا.")) return;
    clearAllLeads();
    onDataChanged();
    setDataMsg("تم حذف كل العملاء.");
  };

  const doClearEvents = () => {
    if (!window.confirm("حذف كل قياسات الحاسبات؟ ستبدأ الإحصائيات من الصفر.")) return;
    clearAllEvents();
    onDataChanged();
    setDataMsg("تم حذف كل أحداث الحاسبات.");
  };

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {/* الأمان */}
      <div className="space-y-6">
        <Panel title="بيانات الدخول" subtitle={`أنت مسجل الآن باسم «${username}» — الجلسة صالحة ٨ ساعات`}>
          <form onSubmit={handleUsername} noValidate>
            <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-paper">
              <UserCog size={17} className="text-accent" aria-hidden="true" />
              تغيير اسم المستخدم
            </h4>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className="field text-left font-latin"
                dir="ltr"
                style={{ textAlign: "right" }}
                aria-label="اسم المستخدم الجديد"
                placeholder="اسم المستخدم الجديد"
              />
              <input
                type="password"
                value={currentPwUser}
                onChange={(e) => setCurrentPwUser(e.target.value)}
                className="field"
                aria-label="كلمة المرور الحالية للتأكيد"
                placeholder="كلمة المرور الحالية للتأكيد"
                autoComplete="current-password"
              />
            </div>
            <button type="submit" className="mt-4 rounded-full bg-accent px-6 py-2.5 text-sm font-bold text-[#07333f] transition hover:bg-ice">
              حفظ اسم المستخدم
            </button>
            {notice(userMsg)}
          </form>

          <form onSubmit={handlePassword} className="mt-8 border-t border-white/10 pt-7" noValidate>
            <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-paper">
              <KeyRound size={17} className="text-accent" aria-hidden="true" />
              تغيير كلمة المرور
            </h4>
            <div className="grid gap-3">
              <input
                type="password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                className="field"
                aria-label="كلمة المرور الحالية"
                placeholder="كلمة المرور الحالية"
                autoComplete="current-password"
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="field"
                aria-label="كلمة المرور الجديدة"
                placeholder="كلمة المرور الجديدة"
                autoComplete="new-password"
              />
              <StrengthMeter password={newPassword} />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="field"
                aria-label="تأكيد كلمة المرور الجديدة"
                placeholder="تأكيد كلمة المرور الجديدة"
                autoComplete="new-password"
              />
            </div>
            <button type="submit" className="mt-4 rounded-full bg-accent px-6 py-2.5 text-sm font-bold text-[#07333f] transition hover:bg-ice">
              تحديث كلمة المرور
            </button>
            {notice(pwMsg)}
          </form>
        </Panel>

        <section className="rounded-2xl border border-accent/25 bg-accent/8 p-6" aria-label="ملاحظات أمنية">
          <h3 className="flex items-center gap-2 text-base font-bold text-paper">
            <ShieldCheck size={19} className="text-accent" aria-hidden="true" />
            ملاحظات الأمان والتشغيل
          </h3>
          <ul className="mt-3 list-disc space-y-2 pr-5 text-sm leading-7 text-[#c3d2d9]">
            <li>كلمة المرور تُحفظ مجزأة (SHA-256) ولا تُخزّن كنص صريح، والدخول يتقفل دقيقة بعد ٥ محاولات فاشلة.</li>
            <li>هذه النسخة محلية داخل متصفح واحد؛ لحفظ البيانات مركزيًا لكل الأجهزة يُربط النظام بخادم وقاعدة بيانات لاحقًا بنفس الواجهة.</li>
            <li>صدّر نسخة احتياطية دوريًا من قسم البيانات أدناه.</li>
          </ul>
        </section>
      </div>

      {/* البيانات */}
      <Panel title="إدارة البيانات" subtitle="تصدير وحذف واستعادة البيانات التجريبية">
        <h4 className="flex items-center gap-2 text-sm font-bold text-paper">
          <Database size={17} className="text-accent" aria-hidden="true" />
          التصدير والنسخ الاحتياطي
        </h4>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button type="button" onClick={exportAll} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-[#07333f] transition hover:bg-ice">
            <Download size={16} aria-hidden="true" />
            نسخة احتياطية شاملة JSON
          </button>
          <button type="button" onClick={exportLeads} className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-paper transition hover:border-accent hover:text-accent">
            تصدير العملاء CSV
          </button>
          <button type="button" onClick={exportEvents} className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-paper transition hover:border-accent hover:text-accent">
            تصدير أحداث الحاسبة CSV
          </button>
        </div>

        <h4 className="mt-8 flex items-center gap-2 text-sm font-bold text-paper">
          <RotateCcw size={17} className="text-accent" aria-hidden="true" />
          البيانات التجريبية
        </h4>
        <p className="mt-2 text-sm leading-7 text-steel">
          عند أول تشغيل حُقنت بيانات عرض (٨ عملاء وأحداث حاسبة لآخر ١٤ يومًا) لتعاين النظام فورًا.
          يمكنك حذفها وإبقاء بياناتك الحقيقية فقط، أو استعادتها في أي وقت.
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button type="button" onClick={doClearDemo} className="rounded-full border border-amber-300/40 px-5 py-2.5 text-sm font-semibold text-amber-200 transition hover:bg-amber-300/10">
            حذف البيانات التجريبية فقط
          </button>
          <button type="button" onClick={doRestoreDemo} className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-paper transition hover:border-accent hover:text-accent">
            استعادة البيانات التجريبية
          </button>
        </div>

        <h4 className="mt-8 flex items-center gap-2 text-sm font-bold text-rose-300">
          <Trash2 size={17} aria-hidden="true" />
          منطقة الخطر
        </h4>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button type="button" onClick={doClearLeads} className="rounded-full border border-rose-400/40 px-5 py-2.5 text-sm font-semibold text-rose-200 transition hover:bg-rose-400/10">
            حذف كل العملاء
          </button>
          <button type="button" onClick={doClearEvents} className="rounded-full border border-rose-400/40 px-5 py-2.5 text-sm font-semibold text-rose-200 transition hover:bg-rose-400/10">
            حذف كل قياسات الحاسبات
          </button>
        </div>

        {dataMsg && (
          <p role="status" className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm leading-6 text-emerald-200">
            <CheckCircle2 size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
            {dataMsg}
          </p>
        )}
      </Panel>
    </div>
  );
}
