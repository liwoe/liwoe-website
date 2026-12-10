import { LEGAL_META, PRIVACY_HIGHLIGHTS, PRIVACY_SECTIONS } from "../../data/legal";

interface PrivacyLedgerProps {
  onScrollTop: () => void;
}

export default function PrivacyLedger({ onScrollTop }: PrivacyLedgerProps) {
  return (
    <section id="datenschutz" className="scroll-mt-10">
      {/* Section Header */}
      <div className="border-b border-[#2B211C]/15 pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#9A4A28]">
          DSGVO / GDPR &amp; TKG 2021
        </p>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1A1411] sm:text-3xl">
          Privacy Policy
        </h2>

        {/* Plain-English Summary Strip (editorial ruled columns, no 01/02 counters) */}
        <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#2B211C]/10 pt-5 sm:grid-cols-3 sm:divide-x sm:divide-[#2B211C]/12">
          {PRIVACY_HIGHLIGHTS.map((item, idx) => (
            <div
              key={item.label}
              className={idx > 0 ? "sm:pl-5" : undefined}
            >
              <h3 className="text-sm font-bold text-[#1A1411]">{item.label}</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-[#574A41]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Full Legal Text — Clean Editorial Broadsheet Typography */}
      <div className="divide-y divide-[#2B211C]/10">
        {PRIVACY_SECTIONS.map((section) => (
          <article
            key={section.id}
            id={section.id}
            className="scroll-mt-10 py-7"
          >
            <h3 className="flex items-baseline gap-2.5 text-lg font-bold tracking-tight text-[#1A1411]">
              <span
                aria-hidden="true"
                className="font-serif text-base font-normal text-[#B8522D]"
              >
                §
              </span>
              <span>{section.title}</span>
            </h3>

            <div className="mt-3 max-w-[65ch] space-y-3.5 text-[15px] leading-[1.75] text-[#2F2621]">
              {section.paragraphs.map((text, i) => (
                <p key={i}>{text}</p>
              ))}
            </div>

            {/* Austrian Data Protection Authority (DSB) Address Block */}
            {section.authority && (
              <address className="mt-5 max-w-md not-italic border-l-2 border-[#D46A3E] bg-[#F5F0E6] px-5 py-4 text-sm text-[#2D241F]">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E5338]">
                  Supervisory Authority
                </p>
                <p className="mt-1 font-semibold text-[#1A1411]">
                  {section.authority.name}
                </p>
                <p className="mt-0.5 text-[13px] text-[#52453D]">
                  {section.authority.street}, {section.authority.city}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-[#6B5A4E]">
                  <span>Tel.: {section.authority.phone}</span>
                  <a
                    href={`mailto:${section.authority.email}`}
                    className="text-[#A44A26] underline decoration-[#A44A26]/35 underline-offset-4 hover:text-[#1A1411]"
                  >
                    {section.authority.email}
                  </a>
                </div>
              </address>
            )}
          </article>
        ))}
      </div>

      {/* Document Colophon Footer */}
      <footer className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#2B211C]/15 pt-6 font-mono text-xs text-[#6B5A4E]">
        <p>
          Updated {LEGAL_META.lastUpdated} ·{" "}
          <a
            href={`mailto:${LEGAL_META.email}`}
            className="text-[#1E1714] underline decoration-[#D46A3E]/50 underline-offset-4 hover:text-[#A44A26]"
          >
            {LEGAL_META.email}
          </a>
        </p>

        <button
          type="button"
          onClick={onScrollTop}
          className="rounded-lg border border-[#2B211C]/18 bg-[#F4EFE4] px-3.5 py-1.5 font-semibold text-[#1E1714] transition-colors hover:border-[#1E1714] hover:bg-[#1E1714] hover:text-[#FAF7F2]"
        >
          Back to top ↑
        </button>
      </footer>
    </section>
  );
}
