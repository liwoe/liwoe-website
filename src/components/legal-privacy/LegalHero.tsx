import { IMPRINT_DATA, LEGAL_META } from "../../data/legal";
import PublisherIdCard from "./PublisherIdCard";

interface LegalHeroProps {
  onNavigateSection: (id: string) => void;
}

export default function LegalHero({ onNavigateSection }: LegalHeroProps) {
  return (
    <section
      id="impressum-top"
      className="grid grid-cols-1 items-center gap-10 pt-2 lg:grid-cols-12 lg:gap-12"
    >
      {/* Left: Open Editorial Masthead */}
      <div className="lg:col-span-6">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#9A4A28]">
          Legal &amp; Privacy · {LEGAL_META.jurisdiction}
        </p>

        <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#1B1512] sm:text-5xl">
          Impressum &amp; Datenschutz
        </h1>

        <p className="mt-4 max-w-lg text-lg leading-relaxed text-[#3B302A]">
          {IMPRINT_DATA.subtitle}
        </p>

        <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-[#5C4E45]">
          Everything required under Austrian media law and the GDPR — laid out
          openly like a printed dossier, without hidden menus, cookie banners,
          or fine print.
        </p>

        {/* Clean Tactile Navigation Buttons */}
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigateSection("impressum")}
            className="rounded-xl bg-[#1E1714] px-5 py-2.5 font-mono text-xs font-semibold text-[#FAF7F2] shadow-[0_10px_22px_-12px_rgba(30,23,20,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D46A3E]"
          >
            Read Imprint ↓
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection("datenschutz")}
            className="rounded-xl border border-[#2B211C]/20 bg-[#FCFBF8]/90 px-5 py-2.5 font-mono text-xs font-semibold text-[#1E1714] shadow-[0_8px_18px_-12px_rgba(30,23,20,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1E1714] hover:bg-[#1E1714] hover:text-[#FAF7F2]"
          >
            Privacy Policy ↓
          </button>

          <span className="ml-1 font-mono text-[11px] text-[#6E5E52]">
            Stand: {LEGAL_META.lastUpdated}
          </span>
        </div>
      </div>

      {/* Right: Flippable Real-Ratio ID Card */}
      <div className="lg:col-span-6">
        <PublisherIdCard />
      </div>
    </section>
  );
}
