import { useCallback, useEffect, useRef, useState } from "react";
import ClipboardPen, {
  PEN_WIDTH,
} from "../components/legal-privacy/ClipboardPen";
import ClipboardRubber from "../components/legal-privacy/ClipboardRubber";
import ClipboardWrapper from "../components/legal-privacy/ClipboardWrapper";
import DrawOverlay, {
  type DrawOverlayHandle,
} from "../components/legal-privacy/DrawOverlay";
import ImprintCard from "../components/legal-privacy/ImprintCard";
import LegalBackground from "../components/legal-privacy/LegalBackground";
import LegalHero from "../components/legal-privacy/LegalHero";
import LegalSidebarNav from "../components/legal-privacy/LegalSidebarNav";
import PrivacyLedger from "../components/legal-privacy/PrivacyLedger";
import { LEGAL_META, PRIVACY_SECTIONS } from "../data/legal";

interface PageProps {
  onBack: () => void;
}

interface ToolPositions {
  pen: { x: number; y: number };
  rubber: { x: number; y: number };
}

const ERASE_RADIUS = 24;

export default function Legal({ onBack }: PageProps) {
  const mainRef = useRef<HTMLElement | null>(null);
  const scrollContentRef = useRef<HTMLDivElement | null>(null);
  const clipboardRef = useRef<HTMLDivElement | null>(null);
  const drawOverlayRef = useRef<DrawOverlayHandle | null>(null);

  const [activeSectionId, setActiveSectionId] = useState<string>("impressum");
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [hasMovedTool, setHasMovedTool] = useState<boolean>(false);
  const [dockPositions, setDockPositions] = useState<ToolPositions | null>(
    null
  );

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

  // Anchor initial pen & rubber resting spots directly onto the top-right of the clipboard
  useEffect(() => {
    const computeDock = () => {
      const container = scrollContentRef.current;
      const clipboard = clipboardRef.current;
      if (!container || !clipboard) return;

      const containerRect = container.getBoundingClientRect();
      const cbRect = clipboard.getBoundingClientRect();

      const cbTop = cbRect.top - containerRect.top;
      const cbRight = cbRect.right - containerRect.left;

      // Pen rests inside the top-right corner of the clipboard (plunger near top walnut rim)
      const penX = Math.max(8, Math.round(cbRight - PEN_WIDTH - 42));
      const penY = Math.round(cbTop + 22);

      // Rubber sits neatly to the left of the pen's upper barrel
      const rubberX = Math.max(8, penX - 58);
      const rubberY = penY + 54;

      setDockPositions({
        pen: { x: penX, y: penY },
        rubber: { x: rubberX, y: rubberY },
      });
    };

    computeDock();

    const observer = new ResizeObserver(computeDock);
    if (scrollContentRef.current) observer.observe(scrollContentRef.current);
    if (clipboardRef.current) observer.observe(clipboardRef.current);
    window.addEventListener("resize", computeDock);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", computeDock);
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

  const handleFirstMove = useCallback(() => {
    setHasMovedTool(true);
  }, []);

  const handleDrawStart = useCallback((x: number, y: number) => {
    drawOverlayRef.current?.beginStroke(x, y);
  }, []);

  const handleDrawMove = useCallback((x: number, y: number) => {
    drawOverlayRef.current?.drawTo(x, y);
  }, []);

  const handleDrawEnd = useCallback(() => {
    drawOverlayRef.current?.endStroke();
  }, []);

  const handleEraseStart = useCallback((x: number, y: number) => {
    drawOverlayRef.current?.beginErase(x, y);
  }, []);

  const handleEraseMove = useCallback((x: number, y: number) => {
    drawOverlayRef.current?.eraseTo(x, y);
  }, []);

  const handleEraseEnd = useCallback(() => {
    drawOverlayRef.current?.endErase();
  }, []);

  return (
    <main
      ref={mainRef}
      style={{ viewTransitionName: "active-card" }}
      className="relative h-[100dvh] w-full overflow-x-clip overflow-y-auto scroll-smooth bg-[#EAE2D3] text-[#1E1714]"
    >
      {/* Layer 0: Raining legal icons background */}
      <LegalBackground />

      {/* Full-height scrollable document wrapper */}
      <div
        ref={scrollContentRef}
        className="relative min-h-full w-full px-5 py-8 sm:px-10 sm:py-12"
      >
        {/* Layer 10: Main page content — exact same container width & vertical rhythm as About.tsx */}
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

          {/* Desk Spread: Sticky Marginalia Index | Giant Clipboard */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[210px_minmax(0,1fr)_92px] lg:gap-7">
            <LegalSidebarNav
              activeSectionId={activeSectionId}
              onNavigateSection={handleNavigateSection}
            />

            <div ref={clipboardRef}>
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
            </div>

            <div aria-hidden="true" className="hidden lg:block" />
          </div>
        </div>

        {/* Layer 40: Full-page ink drawing overlay (above everything except pen & rubber) */}
        <DrawOverlay
          ref={drawOverlayRef}
          containerRef={scrollContentRef}
          eraseRadius={ERASE_RADIUS}
        />

        {/* Layer 50: Movable Pen & Eraser Rubber (anchored initially to clipboard, always above ink) */}
        <ClipboardPen
          containerRef={scrollContentRef}
          scrollProgress={scrollProgress}
          initialPosition={dockPositions?.pen ?? null}
          showMoveHint={!hasMovedTool}
          onFirstMove={handleFirstMove}
          onDrawStart={handleDrawStart}
          onDrawMove={handleDrawMove}
          onDrawEnd={handleDrawEnd}
        />

        <ClipboardRubber
          containerRef={scrollContentRef}
          initialPosition={dockPositions?.rubber ?? null}
          eraseRadius={ERASE_RADIUS}
          showMoveHint={!hasMovedTool}
          onFirstMove={handleFirstMove}
          onEraseStart={handleEraseStart}
          onEraseMove={handleEraseMove}
          onEraseEnd={handleEraseEnd}
        />
      </div>
    </main>
  );
}
