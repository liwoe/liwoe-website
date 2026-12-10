import { IMPRINT_DATA } from "../../data/legal";

export default function ImprintCard() {
  return (
    <section id="impressum" className="scroll-mt-10">
      {/* Header + Tilted Physical Rubber Stamp */}
      <div className="relative flex flex-wrap items-start justify-between gap-4 border-b border-[#2B211C]/15 pb-6">
        <div className="max-w-xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#9A4A28]">
            {IMPRINT_DATA.eyebrow}
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1A1411] sm:text-3xl">
            {IMPRINT_DATA.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#52453D]">
            {IMPRINT_DATA.subtitle}
          </p>
        </div>

        {/* Inked Rubber Stamp Motif */}
        <div
          aria-hidden="true"
          className="select-none rounded-md border-2 border-[#B8522D]/65 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#B8522D]/80 -rotate-3"
        >
          Private · Non-Commercial
        </div>
      </div>

      {/* Statutory Identity Table — always directly visible in plain text */}
      <dl className="divide-y divide-[#2B211C]/10 border-b border-[#2B211C]/15">
        {IMPRINT_DATA.identity.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:items-baseline sm:gap-4"
          >
            <dt className="font-mono text-xs text-[#736257] sm:col-span-4">
              {row.label}
            </dt>
            <dd className="text-[15px] font-medium text-[#1A1411] sm:col-span-8">
              {row.href ? (
                <a
                  href={row.href}
                  className="text-[#A44A26] underline decoration-[#A44A26]/35 underline-offset-4 transition-colors hover:text-[#1A1411]"
                >
                  {row.value}
                </a>
              ) : (
                row.value
              )}
            </dd>
          </div>
        ))}
      </dl>

      {/* Editorial Purpose & Official Profiles */}
      <div className="grid grid-cols-1 gap-8 border-b border-[#2B211C]/15 py-7 md:grid-cols-12">
        <div className="md:col-span-7">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8E5338]">
            {IMPRINT_DATA.purpose.label}
          </h3>
          <p className="mt-2.5 text-[15px] leading-[1.7] text-[#2D241F]">
            {IMPRINT_DATA.purpose.text}
          </p>
        </div>

        <div className="md:col-span-5 md:border-l md:border-[#2B211C]/12 md:pl-7">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8E5338]">
            Further Online Profiles
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#6B5A4E]">
            This imprint also applies to the following official profiles:
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {IMPRINT_DATA.profiles.map((profile) => (
              <li key={profile.url}>
                <a
                  href={profile.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2B211C]/18 bg-[#F4EFE4] px-3.5 py-1.5 font-mono text-xs font-semibold text-[#1E1714] transition-colors hover:border-[#1E1714] hover:bg-[#1E1714] hover:text-[#FAF7F2]"
                >
                  <span>{profile.label}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Copyright & External Link Liability */}
      <div className="grid grid-cols-1 gap-8 pt-7 md:grid-cols-2">
        <div>
          <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8E5338]">
            {IMPRINT_DATA.copyright.label}
          </h3>
          <p className="mt-2.5 text-sm leading-[1.7] text-[#3E332C]">
            {IMPRINT_DATA.copyright.text}
          </p>
        </div>

        <div>
          <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8E5338]">
            {IMPRINT_DATA.liability.label}
          </h3>
          <p className="mt-2.5 text-sm leading-[1.7] text-[#3E332C]">
            {IMPRINT_DATA.liability.text}
          </p>
        </div>
      </div>
    </section>
  );
}
