import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import About from "./components/About";
import Services from "./components/Services";
import Process from "./components/Process";
import WhyGlass from "./components/WhyGlass";
import Gallery from "./components/Gallery";
import QuoteBuilder from "./components/QuoteBuilder";
import Faq from "./components/Faq";
import Contact, { type ContactPrefill } from "./components/Contact";
import Footer from "./components/Footer";
import FloatingContact from "./components/FloatingContact";
const CrmApp = lazy(() => import("./crm/CrmApp"));

export default function App() {
  const [prefill, setPrefill] = useState<ContactPrefill | null>(null);
  const [routeHash, setRouteHash] = useState(() => window.location.hash);

  // مسار لوحة التحكم: ‎#/crm‎ يفتح نظام إدارة العملاء بدل الموقع العام
  useEffect(() => {
    const onHash = () => setRouteHash(window.location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  if (routeHash.startsWith("#/crm")) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-svh items-center justify-center bg-ink text-steel" role="status">
            جارٍ تحميل لوحة إدارة العملاء…
          </div>
        }
      >
        <CrmApp />
      </Suspense>
    );
  }

  /** تعبئة نموذج التواصل مسبقًا من بطاقة خدمة أو من حاسبة المساحة، ثم التمرير إليه */
  const goToContact = useCallback((data: { service?: string; message?: string }) => {
    setPrefill({ nonce: Date.now(), ...data });
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="min-h-screen bg-ink font-sans">
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Services onOrder={(service) => goToContact({ service })} />
        <Process />
        <WhyGlass />
        <Gallery />
        <QuoteBuilder onSend={(data) => goToContact(data)} />
        <Faq />
        <Contact prefill={prefill} />
      </main>
      <Footer />
      <FloatingContact />
    </div>
  );
}
