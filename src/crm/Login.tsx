import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Eye, EyeOff, KeyRound, Lock, ShieldCheck, User } from "lucide-react";
import { LogoMark } from "../components/Logo";
import {
  clearFailedAttempts,
  createSession,
  lockRemainingSeconds,
  recordFailedAttempt,
  verifyCredentials,
} from "./auth";
import { SITE } from "../config/site";

interface LoginProps {
  onSuccess: (username: string) => void;
}

export default function Login({ onSuccess }: LoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [lockSeconds, setLockSeconds] = useState(() => lockRemainingSeconds());

  // عدّ تنازلي لفك القفل
  useEffect(() => {
    if (lockSeconds <= 0) return;
    const t = setInterval(() => setLockSeconds(lockRemainingSeconds()), 500);
    return () => clearInterval(t);
  }, [lockSeconds > 0]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (lockSeconds > 0) return;
    setError(null);
    setBusy(true);
    const cleanUser = username.trim();
    const ok = await verifyCredentials(cleanUser, password);
    setBusy(false);
    if (ok) {
      clearFailedAttempts();
      createSession(cleanUser);
      onSuccess(cleanUser);
    } else {
      recordFailedAttempt();
      setLockSeconds(lockRemainingSeconds());
      setError(
        lockRemainingSeconds() > 0
          ? "محاولات فاشلة متتالية — تم قفل الدخول مؤقتًا."
          : "بيانات الدخول غير صحيحة. تحقق من اسم المستخدم وكلمة المرور وحاول مجددًا.",
      );
      setPassword("");
    }
  };

  const locked = lockSeconds > 0;

  return (
    <main className="blueprint relative flex min-h-svh items-center justify-center overflow-hidden bg-ink px-5 py-12" aria-label="تسجيل دخول إدارة العملاء">
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 right-1/4 h-96 w-96 rounded-full bg-accent/15 blur-[130px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 left-1/5 h-80 w-80 rounded-full bg-accent-deep/25 blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="glass-chip relative w-full max-w-md rounded-[1.75rem] p-8 md:p-10"
      >
        <div className="flex flex-col items-center text-center">
          <LogoMark size={56} />
          <h1 className="mt-5 text-2xl font-bold text-paper">لوحة إدارة العملاء</h1>
          <p className="mt-2 text-sm leading-6 text-steel">
            {SITE.orgName} — سجّل دخولك لإدارة العملاء المحتملين
            <br />
            وقياس أداء حاسبات الموقع
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
          <div>
            <label htmlFor="crm-username" className="mb-2 block text-sm font-semibold text-paper">
              اسم المستخدم
            </label>
            <div className="relative">
              <User size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-steel" aria-hidden="true" />
              <input
                id="crm-username"
                type="text"
                autoComplete="username"
                placeholder="اسم المستخدم"
                className="field pr-11 text-left font-latin"
                style={{ textAlign: "right" }}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={locked || busy}
                required
                dir="ltr"
              />
            </div>
          </div>

          <div>
            <label htmlFor="crm-password" className="mb-2 block text-sm font-semibold text-paper">
              كلمة المرور
            </label>
            <div className="relative">
              <Lock size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-steel" aria-hidden="true" />
              <input
                id="crm-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="كلمة المرور"
                className="field pl-11 pr-11"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={locked || busy}
                required
                dir="ltr"
                style={{ textAlign: "right" }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                className="absolute left-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-steel transition hover:text-accent"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm leading-6 text-rose-200" role="alert">
              <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
              {error}
              {locked && (
                <span className="font-latin font-bold"> {lockSeconds}s</span>
              )}
            </p>
          )}

          <button
            type="submit"
            disabled={locked || busy || !username.trim() || !password}
            className="flex w-full items-center justify-center gap-2.5 rounded-full bg-accent px-6 py-3.5 text-base font-bold text-[#07333f] transition hover:-translate-y-0.5 hover:bg-ice disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
          >
            <KeyRound size={19} aria-hidden="true" />
            {busy ? "جارٍ التحقق…" : locked ? "الدخول مقفل مؤقتًا" : "تسجيل الدخول"}
          </button>
        </form>

        <div className="mt-7 rounded-2xl border border-accent/25 bg-accent/8 px-5 py-4 text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-semibold text-accent">
            <ShieldCheck size={16} aria-hidden="true" />
            بيانات الدخول الافتراضية (للتشغيل الأول)
          </p>
          <p className="mt-2 font-latin text-sm tracking-wide text-paper" dir="ltr">
            admin <span className="text-steel">/</span> Zujaj@2026
          </p>
          <p className="mt-1.5 text-xs leading-5 text-steel">
            غيّر كلمة المرور فورًا من «الإعدادات» بعد أول دخول
          </p>
        </div>

        <p className="mt-6 text-center text-xs leading-5 text-steel">
          نسخة محلية آمنة للاستخدام الأول — للإنتاج متعدد الأجهزة يُنصح لاحقًا بربطها بخادم وقاعدة بيانات.
        </p>
      </motion.div>
    </main>
  );
}
