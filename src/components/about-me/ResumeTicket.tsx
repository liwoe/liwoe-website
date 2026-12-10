import { useState } from "react";
import { ABOUT } from "../../data/about";

export default function ResumeTicket() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(ABOUT.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${ABOUT.email}`;
    }
  };

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#D29B73]/30 bg-[#322620]/[0.96] px-7 py-8 text-[#F3EFE6] shadow-[0_22px_48px_-24px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(250,247,242,0.08)] backdrop-blur-md sm:px-10">
      {/* Subtle ticket notches 
      <span
        aria-hidden="true"
        className="absolute top-1/2 -left-3 h-6 w-6 -translate-y-1/2 rounded-full bg-[#ECEBE4]"
      />
      <span
        aria-hidden="true"
        className="absolute top-1/2 -right-3 h-6 w-6 -translate-y-1/2 rounded-full bg-[#ECEBE4]"
      />
      */ }
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div className="max-w-xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#FAF7F2]">
            Are you intrested in more?
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#C9BBB0]">
            {ABOUT.availabilityNote}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={ABOUT.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-xl bg-[#D46A3E] px-5 py-3 font-mono text-xs font-semibold text-[#FAF7F2] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#C15B30]"
          >
            <span>Open CV (PDF)</span>
            <span className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              ↗
            </span>
          </a>

          <a
            href={ABOUT.cvUrl}
            download={ABOUT.cvFileName}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 font-mono text-xs font-semibold text-[#F3EFE6] transition-colors hover:bg-white/12"
          >
            <span>Download</span>
            <span>↓</span>
          </a>

          <button
            type="button"
            onClick={copyEmail}
            className="rounded-xl border border-white/15 px-4 py-3 font-mono text-xs text-[#DFC5B0] transition-colors hover:border-[#D46A3E] hover:text-[#FAF7F2]"
          >
            {copied ? "Copied email!" : ABOUT.email}
          </button>
        </div>
      </div>
    </section>
  );
}
