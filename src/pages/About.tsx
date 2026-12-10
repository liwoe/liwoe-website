import { useEffect, useState } from "react";
import DeskCards from "../components/about-me/DeskCards";
import PortraitCard from "../components/about-me/PortraitCard";
import ResumeTicket from "../components/about-me/ResumeTicket";
import SkillConstellation from "../components/about-me/SkillConstellation";
import BackgroundCanvas, {
  type EllipseMetrics,
  type StageBounds,
} from "../components/background_canvas";
import { ABOUT } from "../data/about";

interface PageProps {
  onBack: () => void;
}

function getViewportMetrics(): {
  ellipse: EllipseMetrics;
  stageBounds: StageBounds;
} {
  const width = typeof window !== "undefined" ? window.innerWidth : 1280;
  const height = typeof window !== "undefined" ? window.innerHeight : 800;

  return {
    ellipse: {
      width,
      height,
      cx: width * 0.5,
      cy: height * 0.48,
      rx: Math.min(width * 0.44, 640),
      ry: Math.min(height * 0.38, 360),
      focusAngleRad: 0,
    },
    stageBounds: {
      left: 0,
      top: 0,
      width,
      height,
    },
  };
}

export default function About({ onBack }: PageProps) {
  const [bgMetrics, setBgMetrics] = useState(getViewportMetrics);

  useEffect(() => {
    const handleResize = () => setBgMetrics(getViewportMetrics());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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

  return (
    <main
      style={{ viewTransitionName: "active-card" }}
      className="relative h-[100dvh] w-full overflow-x-clip overflow-y-auto bg-[#1a1715] px-5 py-8 text-[#1E1714] sm:px-10 sm:py-12"
    >
      <BackgroundCanvas
        ellipse={bgMetrics.ellipse}
        stageBounds={bgMetrics.stageBounds}
      />

      <div className="relative z-10 mx-auto max-w-5xl space-y-10 pb-12 sm:space-y-12">
        {/* Floating minimal header */}
        <header className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="rounded-xl border border-[#FAF7F2]/55 bg-[#F5F2EB]/90 px-4 py-2 font-mono text-xs font-semibold text-[#1E1714] shadow-[0_10px_28px_-14px_rgba(0,0,0,0.55)] backdrop-blur-md transition-colors hover:bg-[#211A16] hover:text-[#FAF8F3]"
          >
            ← BACK TO DECK
          </button>

          <a
            href={ABOUT.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-[#FAF7F2]/55 bg-[#F5F2EB]/90 px-4 py-2 font-mono text-xs font-semibold text-[#A44A26] shadow-[0_10px_28px_-14px_rgba(0,0,0,0.55)] backdrop-blur-md transition-colors hover:bg-[#D46A3E] hover:text-[#FAF8F3]"
          >
            CV / Resume ↗
          </a>
        </header>

        {/* Section 1: Floating Hero Card */}
        <section className="grid grid-cols-1 items-center gap-10 rounded-[28px] border border-[#FAF7F2]/55 bg-[#F5F2EB]/[0.94] p-7 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.55)] backdrop-blur-md sm:p-11 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs text-[#8A5A40]">
              {ABOUT.role} · {ABOUT.location}
            </p>

            <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#1A1411] sm:text-5xl">
              Hey, I&apos;m {ABOUT.name}.
            </h1>

            <p className="mt-5 text-xl font-medium leading-snug text-[#2E241F]">
              {ABOUT.introLead}
            </p>

            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#4C4039]">
              {ABOUT.introBody}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={ABOUT.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-xl bg-[#211A16] px-5 py-3 font-mono text-xs font-semibold text-[#FAF7F2] shadow-[0_12px_26px_-14px_rgba(33,26,22,0.75)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D46A3E]"
              >
                <span>View CV (PDF)</span>
                <span className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  ↗
                </span>
              </a>

              <a
                href={ABOUT.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-[#2B211C]/18 bg-[#FAF8F3] px-4 py-3 font-mono text-xs font-semibold text-[#2B211C] transition-all hover:-translate-y-0.5 hover:border-[#2B211C]/45"
              >
                GitHub
              </a>

              <a
                href={ABOUT.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-[#2B211C]/18 bg-[#FAF8F3] px-4 py-3 font-mono text-xs font-semibold text-[#2B211C] transition-all hover:-translate-y-0.5 hover:border-[#2B211C]/45"
              >
                LinkedIn
              </a>

              <a
                href={`mailto:${ABOUT.email}`}
                className="px-2 py-2 font-mono text-xs text-[#6B5447] underline decoration-[#6B5447]/35 underline-offset-4 transition-colors hover:text-[#B85D38]"
              >
                {ABOUT.email}
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <PortraitCard />
          </div>
        </section>

        {/* Section 2, 3, 4 */}
        <SkillConstellation />
        <DeskCards />
        <ResumeTicket />
      </div>
    </main>
  );
}
