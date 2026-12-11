import { useEffect, useRef, useState } from "react";
import ProjectScrollRail from "../components/projects/ProjectScrollRail";
import ProjectSection from "../components/projects/ProjectSection";
import ProjectsHeroSlideshow from "../components/projects/ProjectsHeroSlideshow";
import { PROJECTS } from "../data/projects";

interface PageProps {
  onBack: () => void;
}

export default function Projects({ onBack }: PageProps) {
  const mainRef = useRef<HTMLElement | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string>(
    PROJECTS[0]?.id ?? ""
  );

  // Unlock scrolling (mirrors About.tsx & Legal.tsx)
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

  // Scroll-spy to highlight the active project in the index rail
  useEffect(() => {
    const container = mainRef.current;
    if (!container) return;

    const handleScroll = () => {
      const containerTop = container.getBoundingClientRect().top;
      let current = PROJECTS[0]?.id ?? "";

      for (const project of PROJECTS) {
        const el = document.getElementById(project.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top - containerTop <= 220) {
          current = project.id;
        }
      }
      setActiveProjectId(current);
    };

    handleScroll();
    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSelectProject = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <main
      ref={mainRef}
      style={{ viewTransitionName: "active-card" }}
      className="relative h-[100dvh] w-full overflow-x-clip overflow-y-auto scroll-smooth bg-[#1a1715] text-[#1E1714]"
    >
      {/* 1:1 pixel-matched header geometry with About.tsx */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 px-5 py-8 sm:px-10 sm:py-12">
        <header className="mx-auto flex max-w-[76rem] items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="pointer-events-auto rounded-xl border border-[#FAF7F2]/55 bg-[#F5F2EB]/90 px-4 py-2 font-mono text-xs font-semibold text-[#1E1714] shadow-[0_10px_28px_-14px_rgba(0,0,0,0.55)] backdrop-blur-md transition-colors hover:bg-[#211A16] hover:text-[#FAF8F3]"
          >
            ← BACK TO DECK
          </button>
        </header>
      </div>

      {/* Top ~40% animated cover slideshow */}
      <ProjectsHeroSlideshow />

      {/* Main content — exact same width & padding as About.tsx */}
      <div className="relative z-10 px-5 py-10 sm:px-10 sm:py-12">
        <div className="mx-auto max-w-[76rem] space-y-10 pb-12 sm:space-y-12">
          <ProjectScrollRail
            projects={PROJECTS}
            activeId={activeProjectId}
            onSelect={handleSelectProject}
          />

          {PROJECTS.map((project, idx) => (
            <ProjectSection
              key={project.id}
              project={project}
              reversed={idx % 2 === 1}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
