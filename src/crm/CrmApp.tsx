import { useCallback, useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import {
  Calculator,
  ExternalLink,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Settings as SettingsIcon,
  Users,
} from "lucide-react";
import Login from "./Login";
import Dashboard from "./Dashboard";
import Leads, { LeadModal } from "./Leads";
import Kanban from "./Kanban";
import CalculatorAnalytics from "./CalculatorAnalytics";
import Settings from "./Settings";
import { clearSession, getSession } from "./auth";
import {
  addLeadNote,
  createLead,
  deleteLead,
  ensureSeeded,
  loadEvents,
  loadLeads,
  updateLead,
  type NewLeadInput,
} from "./store";
import type { Lead } from "./types";
import { LogoMark } from "../components/Logo";
import { SITE } from "../config/site";

type Tab = "dashboard" | "leads" | "kanban" | "calculators" | "settings";

const TABS: Array<{ id: Tab; label: string; icon: typeof LayoutDashboard }> = [
  { id: "dashboard", label: "لوحة المعلومات", icon: LayoutDashboard },
  { id: "leads", label: "العملاء المحتملون", icon: Users },
  { id: "kanban", label: "خط المبيعات", icon: LayoutGrid },
  { id: "calculators", label: "أداء الحاسبات", icon: Calculator },
  { id: "settings", label: "الإعدادات والأمان", icon: SettingsIcon },
];

const TAB_TITLES: Record<Tab, { title: string; subtitle: string }> = {
  dashboard: {
    title: "نظرة شاملة على المبيعات",
    subtitle: "مؤشرات العملاء وقمع المبيعات وآخر النشاط في مكان واحد",
  },
  leads: {
    title: "العملاء المحتملون",
    subtitle: "بحث وتصفية وتعديل وملاحظات ومراسلة واتساب لكل عميل",
  },
  kanban: {
    title: "خط أنابيب المبيعات",
    subtitle: "تابع طلبات العملاء من «جديد» حتى «مكتمل» مرحلة بمرحلة",
  },
  calculators: {
    title: "قياس أداء حاسبات الموقع",
    subtitle: "حاسبة عرض السعر ودليل السماكات: الفتح والاستخدام والإكمال والتحويل",
  },
  settings: {
    title: "الإعدادات والأمان",
    subtitle: "بيانات الدخول والنسخ الاحتياطي وإدارة بيانات النظام",
  },
};

export default function CrmApp() {
  const [username, setUsername] = useState<string | null>(() => getSession()?.username ?? null);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [events, setEvents] = useState(() => loadEvents());
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setLeads(loadLeads());
    setEvents(loadEvents());
  }, []);

  useEffect(() => {
    ensureSeeded();
    refresh();
  }, [refresh, username]);

  const handleLogout = () => {
    clearSession();
    setUsername(null);
  };

  const handleCreate = useCallback(
    (input: NewLeadInput) => {
      createLead(input);
      refresh();
    },
    [refresh],
  );

  const handleUpdate = useCallback(
    (id: string, patch: Partial<Lead>) => {
      setLeads(updateLead(id, patch));
    },
    [],
  );

  const handleDelete = useCallback(
    (id: string) => {
      setLeads(deleteLead(id));
      setSelectedId((cur) => (cur === id ? null : cur));
    },
    [],
  );

  const handleAddNote = useCallback((leadId: string, text: string) => {
    setLeads(addLeadNote(leadId, text));
  }, []);

  const gotoTab = (next: Tab) => {
    setTab(next);
    refresh();
  };

  if (!username) {
    return <Login onSuccess={(u) => setUsername(u)} />;
  }

  const selectedLead = selectedId ? leads.find((l) => l.id === selectedId) ?? null : null;
  const newCount = leads.filter((l) => l.status === "جديد").length;

  return (
    <div className="min-h-svh bg-ink font-sans" dir="rtl">
      <div className="mx-auto flex max-w-[90rem] gap-6 px-4 py-5 md:px-6">
        {/* الشريط الجانبي */}
        <aside className="sticky top-5 hidden h-fit w-64 shrink-0 rounded-3xl border border-white/10 bg-panel/80 p-5 lg:block" aria-label="تنقّل لوحة التحكم">
          <div className="flex items-center gap-3 border-b border-white/10 pb-5">
            <LogoMark size={40} />
            <div className="leading-tight">
              <p className="font-bold text-paper">{SITE.name}</p>
              <p className="text-[11px] text-steel">نظام إدارة العملاء CRM</p>
            </div>
          </div>

          <nav className="mt-4 space-y-1.5" aria-label="أقسام CRM">
            {TABS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => gotoTab(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-right text-sm font-semibold transition ${
                    active ? "bg-accent font-bold text-[#07333f]" : "text-steel hover:bg-white/5 hover:text-paper"
                  }`}
                >
                  <Icon size={19} aria-hidden="true" />
                  {item.label}
                  {item.id === "leads" && newCount > 0 && (
                    <span
                      className={`mr-auto rounded-full px-2 py-0.5 font-latin text-[11px] font-bold ${
                        active ? "bg-[#07333f]/15 text-[#07333f]" : "bg-rose-400/20 text-rose-300"
                      }`}
                      aria-label={`${newCount} عملاء جدد بانتظار المتابعة`}
                    >
                      {newCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-6 space-y-2 border-t border-white/10 pt-5">
            <a
              href="#home"
              className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-steel transition hover:bg-white/5 hover:text-paper"
            >
              <ExternalLink size={17} aria-hidden="true" />
              عرض الموقع العام
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-right text-sm font-semibold text-rose-300 transition hover:bg-rose-400/10"
            >
              <LogOut size={17} aria-hidden="true" />
              تسجيل الخروج
            </button>
            <p className="px-4 pt-2 text-xs text-steel">
              مسجل باسم <span className="font-latin font-semibold text-paper">{username}</span>
            </p>
          </div>
        </aside>

        {/* المحتوى */}
        <main className="min-w-0 flex-1">
          {/* رأس الجوال */}
          <div className="mb-5 flex items-center justify-between rounded-2xl border border-white/10 bg-panel/80 px-4 py-3 lg:hidden">
            <div className="flex items-center gap-2.5">
              <LogoMark size={34} />
              <div className="leading-tight">
                <p className="text-sm font-bold text-paper">CRM — {SITE.name}</p>
                <p className="text-[11px] text-steel">{username}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a href="#home" aria-label="عرض الموقع العام" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-steel">
                <ExternalLink size={17} />
              </a>
              <button type="button" onClick={handleLogout} aria-label="تسجيل الخروج" className="flex h-9 w-9 items-center justify-center rounded-full border border-rose-400/30 text-rose-300">
                <LogOut size={17} />
              </button>
            </div>
          </div>

          {/* تبويبات الجوال */}
          <nav className="mb-5 flex gap-2 overflow-x-auto pb-1 lg:hidden" aria-label="أقسام CRM للجوال">
            {TABS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => gotoTab(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                    active ? "bg-accent font-bold text-[#07333f]" : "border border-white/15 text-steel"
                  }`}
                >
                  <Icon size={16} aria-hidden="true" />
                  {item.label}
                  {item.id === "leads" && newCount > 0 && (
                    <span className="rounded-full bg-rose-400/25 px-1.5 font-latin text-[11px] font-bold text-rose-200">{newCount}</span>
                  )}
                </button>
              );
            })}
          </nav>

          <header className="mb-7">
            <h1 className="text-2xl font-bold text-paper md:text-3xl">{TAB_TITLES[tab].title}</h1>
            <p className="mt-1.5 text-[15px] text-steel">{TAB_TITLES[tab].subtitle}</p>
          </header>

          {tab === "dashboard" && (
            <Dashboard
              leads={leads}
              events={events}
              onGoCalculator={() => gotoTab("calculators")}
              onOpenLead={(lead) => setSelectedId(lead.id)}
            />
          )}
          {tab === "leads" && (
            <Leads
              leads={leads}
              onCreate={handleCreate}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              onAddNote={handleAddNote}
            />
          )}
          {tab === "kanban" && (
            <Kanban
              leads={leads}
              onMove={(id, status) => handleUpdate(id, { status })}
              onOpen={(lead) => setSelectedId(lead.id)}
            />
          )}
          {tab === "calculators" && <CalculatorAnalytics events={events} leads={leads} />}
          {tab === "settings" && (
            <Settings username={username} onDataChanged={refresh} onCredsChanged={setUsername} />
          )}
        </main>
      </div>

      {/* ملف عميل عند الفتح من اللوحة أو خط المبيعات */}
      <AnimatePresence>
        {selectedLead && (
          <LeadModal
            key={selectedLead.id}
            lead={selectedLead}
            onClose={() => setSelectedId(null)}
            onCreate={handleCreate}
            onUpdate={handleUpdate}
            onAddNote={handleAddNote}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
