import { LEGAL_META, PRIVACY_SECTIONS } from "../../data/legal";

interface LegalSidebarNavProps {
  activeSectionId: string;
  onNavigateSection: (id: string) => void;
}

export default function LegalSidebarNav({
  activeSectionId,
  onNavigateSection,
}: LegalSidebarNavProps) {
  return (
    <aside className="lg:sticky lg:top-8 lg:self-start">
      <nav aria-label="Legal document contents" className="space-y-6 pr-2">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8E5338]">
            Contents
          </p>

          <ul className="mt-3 space-y-1 border-l border-[#2B211C]/15">
            <li>
              <button
                type="button"
                onClick={() => onNavigateSection("impressum")}
                className={`-ml-px block w-full border-l-2 py-1.5 pl-4 text-left text-sm transition-colors ${
                  activeSectionId === "impressum"
                    ? "border-[#D46A3E] font-semibold text-[#1A1411]"
                    : "border-transparent text-[#5C4E45] hover:border-[#2B211C]/35 hover:text-[#1A1411]"
                }`}
              >
                Imprint (§ 25 MedienG)
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => onNavigateSection("datenschutz")}
                className={`-ml-px block w-full border-l-2 py-1.5 pl-4 text-left text-sm transition-colors ${
                  activeSectionId === "datenschutz"
                    ? "border-[#D46A3E] font-semibold text-[#1A1411]"
                    : "border-transparent text-[#5C4E45] hover:border-[#2B211C]/35 hover:text-[#1A1411]"
                }`}
              >
                Privacy Overview
              </button>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8E5338]">
            Privacy Sections
          </p>

          <ul className="mt-3 space-y-1 border-l border-[#2B211C]/15">
            {PRIVACY_SECTIONS.map((sec) => {
              const isActive = activeSectionId === sec.id;
              return (
                <li key={sec.id}>
                  <button
                    type="button"
                    onClick={() => onNavigateSection(sec.id)}
                    className={`-ml-px block w-full border-l-2 py-1.5 pl-4 text-left text-[13px] leading-snug transition-colors ${
                      isActive
                        ? "border-[#D46A3E] font-semibold text-[#1A1411]"
                        : "border-transparent text-[#5C4E45] hover:border-[#2B211C]/35 hover:text-[#1A1411]"
                    }`}
                  >
                    {sec.title}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="border-t border-[#2B211C]/12 pt-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A6457]">
            Direct Contact
          </p>
          <a
            href={`mailto:${LEGAL_META.email}`}
            className="mt-1 inline-block break-all font-mono text-xs font-medium text-[#1E1714] underline decoration-[#D46A3E]/55 underline-offset-4 transition-colors hover:text-[#A44A26]"
          >
            {LEGAL_META.email}
          </a>
        </div>
      </nav>
    </aside>
  );
}
