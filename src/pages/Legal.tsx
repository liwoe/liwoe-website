import { useEffect, useRef, useState } from "react";
import ClipboardPen from "../components/legal-privacy/ClipboardPen";
import ClipboardWrapper from "../components/legal-privacy/ClipboardWrapper";
import ImprintCard from "../components/legal-privacy/ImprintCard";
import LegalBackground from "../components/legal-privacy/LegalBackground";
import LegalHero from "../components/legal-privacy/LegalHero";
import LegalSidebarNav from "../components/legal-privacy/LegalSidebarNav";
import PrivacyLedger from "../components/legal-privacy/PrivacyLedger";
import { LEGAL_META, PRIVACY_SECTIONS } from "../data/legal";

interface PageProps {
  onBack: () => void;
}

export default function Legal({ onBack }: PageProps) {
  const mainRef = useRef<HTMLElement | null>(null);
  const [activeSectionId, setActiveSectionId] = useState<string>("impressum");
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  // Unlock scrolling (mirrors About.tsx because App.tsx locks overflow)
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const root = document.getElementById("root");

    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevRootOverflow = root?.style.overflow ?? "";

    html.style.overflow = "auto";
    body.style.overflow = "auto";
    if (root) root.style.overflow = "auto";

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      if (root) root.style.overflow = prevRootOverflow;
    };
  }, []);

  // Track active section and reading progress inside <main>
  useEffect(() => {
    const container = mainRef.current;
    if (!container) return;

    const trackedIds = [
      "impressum",
      "datenschutz",
      ...PRIVACY_SECTIONS.map((s) => s.id),
    ];

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const maxScroll = Math.max(scrollHeight - clientHeight, 1);
      setScrollProgress(
        Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100))
      );

      const containerTop = container.getBoundingClientRect().top;
      let current = trackedIds[0];

      for (const id of trackedIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top - containerTop <= 150) {
          current = id;
        }
      }

      setActiveSectionId(current);
    };

    handleScroll();
    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavigateSection = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleScrollTop = () => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main
      ref={mainRef}
      style={{ viewTransitionName: "active-card" }}
      className="relative h-[100dvh] w-full overflow-x-clip overflow-y-auto scroll-smooth bg-[#EAE2D3] px-5 py-8 text-[#1E1714] sm:px-10 sm:py-12"
    >
      <LegalBackground />

      {/* Exact same container width & vertical rhythm as About.tsx */}
      <div className="relative z-10 mx-auto max-w-[76rem] space-y-10 pb-12 sm:space-y-12">
        {/* Floating minimal header — pixel-matched height, padding & coordinates to About.tsx */}
        <header className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-[34px] items-center justify-center rounded-xl border border-[#2B211C]/18 bg-[#F5F2EB]/92 px-4 py-2 font-mono text-xs font-semibold leading-4 text-[#1E1714] shadow-[0_10px_28px_-14px_rgba(33,24,18,0.45)] backdrop-blur-md transition-colors hover:border-[#211A16] hover:bg-[#211A16] hover:text-[#FAF8F3]"
          >
            ← BACK TO DECK
          </button>

          <a
            href={`mailto:${LEGAL_META.email}`}
            className="inline-flex h-[34px] items-center justify-center rounded-xl border border-[#2B211C]/18 bg-[#F5F2EB]/92 px-4 py-2 font-mono text-xs font-semibold leading-4 text-[#A44A26] shadow-[0_10px_28px_-14px_rgba(33,24,18,0.45)] backdrop-blur-md transition-colors hover:border-[#D46A3E] hover:bg-[#D46A3E] hover:text-[#FAF8F3]"
          >
            Direct Mail ↗
          </a>
        </header>

        {/* Hero Masthead + Flippable ID Card */}
        <LegalHero onNavigateSection={handleNavigateSection} />

        {/* Desk Spread: Sticky Marginalia Index | Giant Clipboard | Sticky Pen */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[210px_minmax(0,1fr)_60px] lg:gap-7">
          <LegalSidebarNav
            activeSectionId={activeSectionId}
            onNavigateSection={handleNavigateSection}
          />

          <ClipboardWrapper onNavigateSection={handleNavigateSection}>
            <ImprintCard />

            {/* Classic Legal Rule Divider */}
            <div
              aria-hidden="true"
              className="my-12 flex items-center gap-4 text-[#B8522D]/60"
            >
              <span className="h-px flex-1 bg-[#2B211C]/15" />
              <span className="font-serif text-lg">§</span>
              <span className="h-px flex-1 bg-[#2B211C]/15" />
            </div>

            <PrivacyLedger onScrollTop={handleScrollTop} />
          </ClipboardWrapper>

          <ClipboardPen scrollProgress={scrollProgress} />
        </div>
      </div>
    </main>
  );
}
