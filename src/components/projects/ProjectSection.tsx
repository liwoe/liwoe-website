import { useState, type MouseEvent } from "react";
import type { ProjectItem } from "../../data/projects";

interface ProjectSectionProps {
  project: ProjectItem;
  reversed?: boolean;
}

function ProjectSchematic({ kind, index }: { kind: ProjectItem["visualKind"]; index: string }) {
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className="relative flex min-h-[280px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#3b332c] bg-[#1a1715] p-6 text-[#FAF8F3] transition-transform duration-300 hover:-translate-y-0.5"
    >
      {/* Interactive cursor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(240px circle at ${spot.x}% ${spot.y}%, rgba(224, 122, 71, 0.18), transparent 70%)`,
        }}
      />

      {/* Top schematic bar */}
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px] text-[#d49a6a]">
        <span>FIG_{index}.SVG</span>
        <span className="text-[#4d4239]">1:1 // PREVIEW</span>
      </div>

      {/* Minimal vector diagram per project type */}
      <div className="relative z-10 my-6 flex items-center justify-center">
        {kind === "mesh" && (
          <svg viewBox="0 0 260 120" className="h-28 w-full max-w-[260px]" fill="none">
            <path d="M35 60 L105 25 L165 90 L225 55" stroke="#3b332c" strokeWidth="1.5" strokeDasharray="4 4" />
            <path d="M35 60 L105 92 L165 28 L225 55" stroke="#d49a6a" strokeWidth="1.5" />
            <path d="M105 25 L105 92 M165 28 L165 90" stroke="#4d4239" strokeWidth="1.2" />
            {[
              [35, 60, "#e07a47"],
              [105, 25, "#d49a6a"],
              [105, 92, "#d49a6a"],
              [165, 28, "#d49a6a"],
              [165, 90, "#4d4239"],
              [225, 55, "#e07a47"],
            ].map(([cx, cy, fill], i) => (
              <circle key={i} cx={cx as number} cy={cy as number} r="6" fill={fill as string} />
            ))}
          </svg>
        )}

        {kind === "hardware" && (
          <svg viewBox="0 0 260 120" className="h-28 w-full max-w-[260px]" fill="none">
            <rect x="70" y="22" width="120" height="76" rx="10" stroke="#d49a6a" strokeWidth="1.5" fill="#2b2520" />
            <rect x="92" y="40" width="76" height="40" rx="5" stroke="#e07a47" strokeWidth="1.5" />
            {[36, 52, 68, 84].map((y) => (
              <g key={y}>
                <line x1="50" y1={y} x2="70" y2={y} stroke="#4d4239" strokeWidth="2" />
                <line x1="190" y1={y} x2="210" y2={y} stroke="#4d4239" strokeWidth="2" />
              </g>
            ))}
            <text x="130" y="64" textAnchor="middle" fill="#FAF8F3" className="font-mono text-[10px]">
              NFC // MCU
            </text>
          </svg>
        )}

        {kind === "engine" && (
          <svg viewBox="0 0 260 120" className="h-28 w-full max-w-[260px]" fill="none">
            <path d="M25 90 C 80 15, 180 15, 235 90" stroke="#e07a47" strokeWidth="1.8" />
            <path d="M25 90 L 95 25 L 165 25 L 235 90" stroke="#3b332c" strokeWidth="1.2" strokeDasharray="3 3" />
            <circle cx="95" cy="25" r="4.5" fill="#d49a6a" />
            <circle cx="165" cy="25" r="4.5" fill="#d49a6a" />
            <circle cx="25" cy="90" r="5" fill="#e07a47" />
            <circle cx="235" cy="90" r="5" fill="#e07a47" />
          </svg>
        )}
      </div>

      {/* Bottom caption */}
      <div className="relative z-10 flex items-center justify-between border-t border-[#2b2520] pt-3 font-mono text-[11px] text-[#EAE2D3]/60">
        <span>REPLACE WITH SCREENSHOT OR DEMO</span>
        <span className="text-[#e07a47]">● READY</span>
      </div>
    </div>
  );
}

export default function ProjectSection({
  project,
  reversed = false,
}: ProjectSectionProps) {
  const [tab, setTab] = useState<"overview" | "architecture">("overview");

  return (
    <section
      id={project.id}
      className="scroll-mt-24 rounded-[28px] border border-[#FAF7F2]/55 bg-[#F5F2EB]/[0.95] p-7 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.55)] backdrop-blur-md transition-shadow duration-300 hover:shadow-[0_28px_70px_-22px_rgba(0,0,0,0.68)] sm:p-11"
    >
      {/* Top metadata row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2B211C]/12 pb-5">
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="rounded-lg bg-[#1a1715] px-2.5 py-1 font-semibold text-[#e07a47]">
            {project.index}
          </span>
          <span className="text-[#8A5A40]">{project.category}</span>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs text-[#6B5447]">
          <span>{project.year}</span>
          <span aria-hidden="true">·</span>
          <span className="rounded-md border border-[#2B211C]/15 bg-[#EAE2D3]/70 px-2 py-0.5 text-[11px] text-[#2B211C]">
            {project.status}
          </span>
        </div>
      </div>

      {/* Main 12-col split */}
      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
        <div className={`lg:col-span-7 ${reversed ? "lg:order-2" : ""}`}>
          <h2 className="text-3xl font-bold tracking-tight text-[#1A1411] sm:text-4xl">
            {project.title}
          </h2>
          <p className="mt-2 text-base font-medium text-[#5E4A3E] sm:text-lg">
            {project.subtitle}
          </p>

          {/* Interactive Overview / Architecture Switcher */}
          <div className="mt-6 inline-flex rounded-xl border border-[#2B211C]/15 bg-[#EAE2D3]/75 p-1 font-mono text-xs">
            <button
              type="button"
              onClick={() => setTab("overview")}
              className={`rounded-lg px-3.5 py-1.5 transition-colors ${
                tab === "overview"
                  ? "bg-[#1a1715] text-[#FAF8F3]"
                  : "text-[#5E4A3E] hover:text-[#1A1411]"
              }`}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => setTab("architecture")}
              className={`rounded-lg px-3.5 py-1.5 transition-colors ${
                tab === "architecture"
                  ? "bg-[#1a1715] text-[#FAF8F3]"
                  : "text-[#5E4A3E] hover:text-[#1A1411]"
              }`}
            >
              Architecture
            </button>
          </div>

          <p className="mt-4 text-[15px] leading-relaxed text-[#4C4039]">
            {tab === "overview" ? project.summary : project.architectureNote}
          </p>

          {/* Key highlights */}
          <ul className="mt-5 space-y-2 text-sm text-[#3A2E28]">
            {project.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-1 font-mono text-xs text-[#e07a47]">→</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* Stack chips */}
          <div className="mt-6 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-lg border border-[#2B211C]/15 bg-[#FAF8F3] px-2.5 py-1 font-mono text-[11px] font-medium text-[#2B211C]"
              >
                {tech}
              </span>
            ))}
          </div>

          {/* Actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1a1715] px-4 py-2.5 font-mono text-xs font-semibold text-[#FAF8F3] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e07a47]"
              >
                <span>Source Code</span>
                <span>↗</span>
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#2B211C]/20 bg-[#FAF8F3] px-4 py-2.5 font-mono text-xs font-semibold text-[#2B211C] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1a1715] hover:bg-[#1a1715] hover:text-[#FAF8F3]"
              >
                <span>Live Demo</span>
                <span>↗</span>
              </a>
            )}
          </div>
        </div>

        {/* Right/Left visual + metrics column */}
        <div className={`space-y-4 lg:col-span-5 ${reversed ? "lg:order-1" : ""}`}>
          <ProjectSchematic kind={project.visualKind} index={project.index} />

          {/* Metrics strip */}
          <div className="grid grid-cols-3 gap-2.5">
            {project.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-[#2B211C]/12 bg-[#FAF8F3] px-3 py-2.5"
              >
                <div className="font-mono text-[10px] tracking-wider text-[#8A5A40]">
                  {metric.label}
                </div>
                <div className="mt-1 font-mono text-sm font-semibold text-[#1A1411]">
                  {metric.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
