import { useEffect, useState } from "react";
import { PALETTE } from "../../data/projects";
import { PROJECT_COVERS } from "./covers";

const AUTO_ADVANCE_MS = 9000;

export default function ProjectsHeroSlideshow() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slideCount = PROJECT_COVERS.length;

  useEffect(() => {
    if (slideCount <= 1 || isPaused) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(timer);
  }, [slideCount, isPaused]);

  const activeSlide = PROJECT_COVERS[activeIndex];

  return (
    <section
      aria-label="Projects showcase header"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative flex h-[40dvh] min-h-[340px] max-h-[480px] w-full items-center justify-center overflow-hidden border-b border-[#3b332c] bg-[#1a1715] text-[#FAF8F3]"
    >
      {/* Layer 0: Cover slides */}
      {PROJECT_COVERS.map((slide, idx) => {
        const CoverComponent = slide.component;
        const isActive = idx === activeIndex;
        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              isActive
                ? "pointer-events-auto opacity-100"
                : "pointer-events-none opacity-0"
            }`}
          >
            <CoverComponent isActive={isActive} />
          </div>
        );
      })}

      {/* Layer 10: Subtle vignette for text legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(26, 23, 21, 0.22) 0%, rgba(26, 23, 21, 0.72) 100%)",
        }}
      />

      {/* Layer 20: Title & Quote */}
      <div className="pointer-events-none relative z-20 mx-auto flex max-w-3xl flex-col items-center px-6 pt-6 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-[#FAF8F3] drop-shadow-[0_6px_24px_rgba(0,0,0,0.5)] sm:text-5xl md:text-6xl">
          My Personal Projects
        </h1>

        <figure className="mt-4 max-w-xl">
          <blockquote className="text-sm leading-relaxed text-[#EAE2D3]/90 sm:text-base">
            “If debugging is the process of removing software bugs, then
            programming must be the process of putting them in.”
          </blockquote>
          <figcaption
            className="mt-2 font-mono text-xs tracking-wide"
            style={{ color: PALETTE.amber }}
          >
            — Edsger W. Dijkstra
          </figcaption>
        </figure>
      </div>

      {/* Layer 30: Bottom pill-dot controls */}
      <div className="absolute inset-x-0 bottom-5 z-30 flex items-center justify-center px-6">
        <div className="flex items-center gap-3 rounded-full border border-[#3b332c] bg-[#1a1715]/75 px-3.5 py-1.5 backdrop-blur-md">
          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label="Cover slides"
          >
            {PROJECT_COVERS.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show cover ${slide.label}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    isActive
                      ? "w-7 bg-[#e07a47]"
                      : "w-2 bg-[#4d4239] hover:bg-[#d49a6a]"
                  }`}
                />
              );
            })}
          </div>

          <span className="h-3 w-px bg-[#3b332c]" aria-hidden="true" />

          <span className="font-mono text-[11px] text-[#d49a6a]">
            {activeSlide.label}
          </span>
        </div>
      </div>
    </section>
  );
}
