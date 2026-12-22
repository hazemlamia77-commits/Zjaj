import { useCallback, useState } from "react";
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

export default function App() {
  const [prefill, setPrefill] = useState<ContactPrefill | null>(null);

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
