/**
 * نظام دخول CRM — اسم مستخدم + كلمة مرور مجزأة (SHA-256).
 *
 * ⚠️ نسخة تشغيل محلية: التجزئة والتحقق يتمّان في المتصفح للعرض والاستخدام الأولي
 * داخل متصفح واحد. للإنتاج الحقيقي متعدد الأجهزة يجب نقل التحقق إلى خادم
 * (جلسات/كوكيز آمنة + قاعدة بيانات) — البنية هنا مهيأة لذلك.
 */

const AUTH_KEY = "zjaj_crm_auth_v1";
const SESSION_KEY = "zjaj_crm_session";
const LOCK_KEY = "zjaj_crm_lock_v1";

const SESSION_DURATION_MS = 8 * 60 * 60 * 1000; // ٨ ساعات
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 60 * 1000; // قفل دقيقة بعد ٥ محاولات فاشلة

/** بيانات الدخول الافتراضية للتشغيل الأول (غيّرها فورًا من الإعدادات) */
export const DEFAULT_USERNAME = "admin";
const DEFAULT_PASSWORD_HASH =
  "4ac73cfea0aab881026b494cc7647a552486349c4c5547a3c453d32a72bb4902"; // SHA-256("Zujaj@2026")

interface AuthConfig {
  username: string;
  passwordHash: string;
}

/** تجزئة SHA-256 عبر Web Crypto مع بديل احتياطي بسيط عند عدم التوفر */
export async function hashPassword(password: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (subtle) {
    const data = new TextEncoder().encode(password);
    const digest = await subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // بديل نادر الاستخدام (بيئات غير آمنة) — ليس بديلًا أمنيًا كاملًا
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < password.length; i++) {
    const ch = password.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16) + (h1 >>> 0).toString(16);
}

export function getAuthConfig(): AuthConfig {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AuthConfig;
      if (parsed.username && parsed.passwordHash) return parsed;
    }
  } catch {
    /* تجاهل — نعود للافتراضي */
  }
  return { username: DEFAULT_USERNAME, passwordHash: DEFAULT_PASSWORD_HASH };
}

export async function verifyCredentials(username: string, password: string): Promise<boolean> {
  const cfg = getAuthConfig();
  if (username.trim() !== cfg.username) return false;
  const hash = await hashPassword(password);
  return hash === cfg.passwordHash;
}

export interface Session {
  username: string;
  expiresAt: number;
}

export function createSession(username: string): Session {
  const session: Session = { username, expiresAt: Date.now() + SESSION_DURATION_MS };
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* بيئة بلا تخزين جلسة */
  }
  return session;
}

export function getSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as Session;
    if (Date.now() > session.expiresAt) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* تجاهل */
  }
}

interface LockState {
  failed: number;
  lockedUntil: number;
}

function getLockState(): LockState {
  try {
    const raw = localStorage.getItem(LOCK_KEY);
    if (raw) return JSON.parse(raw) as LockState;
  } catch {
    /* تجاهل */
  }
  return { failed: 0, lockedUntil: 0 };
}

function saveLockState(state: LockState): void {
  try {
    localStorage.setItem(LOCK_KEY, JSON.stringify(state));
  } catch {
    /* تجاهل */
  }
}

/** الوقت المتبقي (بالثواني) على فك القفل، 0 = غير مقفل */
export function lockRemainingSeconds(): number {
  const { lockedUntil } = getLockState();
  const remain = Math.ceil((lockedUntil - Date.now()) / 1000);
  return remain > 0 ? remain : 0;
}

/** يُستدعى عند فشل محاولة دخول — يفعّل القفل بعد الحد الأقصى */
export function recordFailedAttempt(): void {
  const state = getLockState();
  state.failed += 1;
  if (state.failed >= MAX_FAILED_ATTEMPTS) {
    state.lockedUntil = Date.now() + LOCK_DURATION_MS;
    state.failed = 0;
  }
  saveLockState(state);
}

export function clearFailedAttempts(): void {
  saveLockState({ failed: 0, lockedUntil: 0 });
}

/** تحديث بيانات الدخول (من صفحة الإعدادات) */
export function updateCredentials(username: string, passwordHash: string): void {
  const cfg: AuthConfig = { username: username.trim(), passwordHash };
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify(cfg));
  } catch {
    /* تجاهل */
  }
}

/** تقييم قوة كلمة المرور: ٠ ضعيفة جدًا … ٤ قوية جدًا */
export function passwordStrength(password: string): number {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(score, 4);
}
