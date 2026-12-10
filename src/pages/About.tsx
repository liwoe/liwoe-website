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

      <div className="relative z-10 mx-auto max-w-[76rem] space-y-10 pb-12 sm:space-y-12">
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
                className="group inline-flex items-center gap-2 rounded-xl bg-[#D46A3E] border-[#D46A3E] px-5 py-3 font-mono text-xs font-semibold text-[#FAF7F2] shadow-[0_12px_26px_-14px_rgba(33,26,22,0.75)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#211A16] hover:bg-[#211A16]"
              >
                <span>View CV (PDF)</span>
                <span className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  ↗
                </span>
              </a>

              {/* GitHub Button */}
              <a
                href={ABOUT.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="group relative inline-flex h-[42px] w-28 items-center justify-center overflow-hidden rounded-xl border border-[#2B211C]/18 bg-[#FAF8F3] px-4 font-mono text-xs font-semibold text-[#2B211C] shadow-[0_8px_20px_-14px_rgba(33,26,22,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#211A16] hover:bg-[#211A16] hover:text-[#FAF7F2]"
              >
                <span className="transition-all duration-200 group-hover:-translate-y-7 group-hover:opacity-0">
                  GitHub
                </span>
                <span className="absolute inset-0 flex translate-y-7 items-center justify-center opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                    />
                  </svg>
                </span>
              </a>

              {/* LinkedIn Button */}
              <a
                href={ABOUT.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="group relative inline-flex h-[42px] w-28 items-center justify-center overflow-hidden rounded-xl border border-[#2B211C]/18 bg-[#FAF8F3] px-4 font-mono text-xs font-semibold text-[#2B211C] shadow-[0_8px_20px_-14px_rgba(33,26,22,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#211A16] hover:bg-[#211A16] hover:text-[#FAF7F2]"
              >
                <span className="transition-all duration-200 group-hover:-translate-y-7 group-hover:opacity-0">
                  LinkedIn
                </span>
                <span className="absolute inset-0 flex translate-y-7 items-center justify-center opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                </span>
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
