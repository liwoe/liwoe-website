import type { ProjectItem } from "../../data/projects";

interface ProjectScrollRailProps {
  projects: ProjectItem[];
  activeId: string;
  onSelect: (id: string) => void;
}

export default function ProjectScrollRail({
  projects,
  activeId,
  onSelect,
}: ProjectScrollRailProps) {
  return (
    <nav
      aria-label="Project index"
      className="sticky top-4 z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#3b332c] bg-[#1a1715]/90 px-4 py-3 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.75)] backdrop-blur-md"
    >
      <span className="font-mono text-xs text-[#d49a6a]">
        INDEX // {projects.length.toString().padStart(2, "0")} BUILDS
      </span>

      <div className="flex flex-wrap items-center gap-2">
        {projects.map((project) => {
          const isActive = project.id === activeId;
          return (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelect(project.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 font-mono text-xs transition-all duration-200 ${
                isActive
                  ? "border-[#e07a47] bg-[#e07a47] text-[#FAF8F3] shadow-[0_8px_20px_-10px_rgba(224,122,71,0.8)]"
                  : "border-[#3b332c] bg-[#2b2520]/80 text-[#EAE2D3]/75 hover:border-[#d49a6a]/60 hover:text-[#FAF8F3]"
              }`}
            >
              <span className="opacity-70">{project.index}</span>
              <span>{project.title}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
