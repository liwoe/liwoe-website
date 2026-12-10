import { useState } from "react";
import type { NavCardItem } from "../data/nav_cards";

interface NavCardProps {
  card: NavCardItem;
  isFocused: boolean;
  onFocusRequest: () => void;
}

function CardGraphic({ variant }: { variant: NavCardItem["variant"] }) {
  switch (variant) {
    case "dossier":
      return (
        <div className="flex h-full w-full flex-col justify-between p-4 font-mono text-[11px] text-[#141413]/75">
          <div className="flex items-center justify-between border-b border-[#141413]/12 pb-2.5">
            <span className="font-bold tracking-tight text-[#141413]">LIWOE // DOSSIER</span>
            <span className="rounded bg-[#E85D2A] px-2 py-0.5 text-[9px] font-bold tracking-wider text-[#141413]">
              PRIMARY
            </span>
          </div>
          <div className="space-y-2">
            <div className="h-2 w-4/5 rounded-full bg-[#141413]/18" />
            <div className="h-2 w-3/5 rounded-full bg-[#141413]/12" />
            <div className="h-2 w-2/3 rounded-full bg-[#E85D2A]/65" />
          </div>
          <div className="flex justify-between text-[10px] tracking-wider text-[#141413]/50">
            <span>SYSTEMS · HARDWARE</span>
            <span>VIENNA</span>
          </div>
        </div>
      );
    case "blueprint":
      return (
        <svg viewBox="0 0 260 130" className="h-full w-full" fill="none">
          <rect x="24" y="22" width="76" height="86" rx="8" stroke="#141413" strokeWidth="1.5" />
          <rect x="122" y="22" width="114" height="36" rx="6" stroke="#141413" strokeWidth="1.5" />
          <rect x="122" y="72" width="114" height="36" rx="6" stroke="#E85D2A" strokeWidth="1.7" />
          <path d="M100 65 H122" stroke="#E85D2A" strokeWidth="1.6" />
          <circle cx="62" cy="65" r="14" stroke="#141413" strokeDasharray="3 3" strokeWidth="1.3" />
          <circle cx="62" cy="65" r="3" fill="#E85D2A" />
        </svg>
      );
    case "editorial":
      return (
        <div className="flex h-full w-full flex-col justify-between p-4">
          <div className="flex items-center justify-between font-mono text-[10px] tracking-wider">
            <span className="text-[#E85D2A]">ISSUE // NOTES</span>
            <span className="text-[#141413]/40">MDX</span>
          </div>
          <div className="space-y-2">
            <div className="h-2.5 w-4/5 rounded-sm bg-[#141413]/80" />
            <div className="h-1.5 w-full rounded-sm bg-[#141413]/20" />
            <div className="h-1.5 w-11/12 rounded-sm bg-[#141413]/20" />
            <div className="h-1.5 w-3/4 rounded-sm bg-[#141413]/15" />
          </div>
        </div>
      );
    case "terminal":
      return (
        <div className="flex h-full w-full flex-col justify-between bg-[#141413] p-4 font-mono text-[11px] text-[#ECEBE4]/85">
          <div className="flex items-center justify-between">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ECEBE4]/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#ECEBE4]/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#E85D2A]" />
            </div>
            <span className="text-[9px] text-[#8E8D86]">main</span>
          </div>
          <div className="space-y-1.5">
            <p>$ git log --oneline -3</p>
            <p className="text-[#ECEBE4]/45">a4f91c2 refactor: core engine</p>
            <p className="text-[#E85D2A]">8d21b0e feat: elliptical rail</p>
          </div>
        </div>
      );
    case "circuit":
      return (
        <svg viewBox="0 0 260 130" className="h-full w-full" fill="none">
          <rect x="30" y="30" width="66" height="70" rx="7" stroke="#141413" strokeWidth="1.5" />
          <path d="M96 48 H150 V34 H218" stroke="#E85D2A" strokeWidth="1.8" />
          <path d="M96 82 H166 V96 H218" stroke="#141413" strokeWidth="1.4" strokeOpacity="0.55" />
          <circle cx="218" cy="34" r="5" fill="#E85D2A" />
          <circle cx="218" cy="96" r="5" stroke="#141413" strokeWidth="1.6" />
        </svg>
      );
    case "signal":
      return (
        <svg viewBox="0 0 260 130" className="h-full w-full" fill="none">
          <path
            d="M18 65 C 52 18, 84 112, 120 65 S 188 18, 242 65"
            stroke="#E85D2A"
            strokeWidth="2"
          />
          <line
            x1="18"
            y1="65"
            x2="242"
            y2="65"
            stroke="#141413"
            strokeOpacity="0.18"
            strokeDasharray="3 3"
          />
          <circle cx="120" cy="65" r="5" fill="#141413" />
        </svg>
      );
  }
}

export function NavCard({ card, isFocused, onFocusRequest }: NavCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCardClick = async (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("[data-secondary-link]")) return;

    if (!isFocused) {
      e.preventDefault();
      onFocusRequest();
      return;
    }

    if (card.copyValue) {
      e.preventDefault();
      try {
        await navigator.clipboard.writeText(card.copyValue);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } catch {
        window.location.href = card.href;
      }
      return;
    }

    if (card.external) {
      window.open(card.href, "_blank", "noopener,noreferrer");
    } else {
      window.location.href = card.href;
    }
  };

  return (
    <article
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          handleCardClick(e as unknown as React.MouseEvent);
        }
      }}
      className={`group flex h-[clamp(440px,62vh,545px)] w-[clamp(340px,27vw,430px)] cursor-pointer flex-col justify-between rounded-[24px] border bg-[#ECEBE4] p-6 text-[#141413] transition-[transform,scale,border-color,box-shadow,filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] select-none hover:scale-[1.1] sm:p-7 ${
        isFocused
          ? "border-[#E85D2A] shadow-[0_36px_95px_rgba(232,93,42,0.22),0_22px_55px_rgba(0,0,0,0.7)]"
          : "border-[#141413]/20 brightness-[0.86] shadow-[0_20px_50px_rgba(0,0,0,0.65)] hover:brightness-100"
      }`}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between font-mono text-[11px] font-semibold tracking-wider text-[#141413]/55">
        <span className="rounded-md border border-[#141413]/15 bg-[#141413]/[0.03] px-2.5 py-1">
          {card.tag}
        </span>
        <span className={`text-xs ${isFocused ? "font-bold text-[#E85D2A]" : ""}`}>
          {card.index}
        </span>
      </div>

      {/* Graphic window */}
      <div className="my-4 h-44 w-full overflow-hidden rounded-2xl border border-[#141413]/10 bg-[#E2E0D5] sm:h-52">
        <CardGraphic variant={card.variant} />
      </div>

      {/* Copy */}
      <div className="space-y-2">
        <h2 className="text-2xl font-bold tracking-tight text-[#141413] sm:text-[28px] sm:leading-tight">
          {card.title}
        </h2>
        <p className="line-clamp-3 text-[13px] leading-relaxed text-[#141413]/70 sm:text-sm">
          {card.subtitle}
        </p>
      </div>

      {/* Footer actions */}
      <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#141413]/10 pt-4">
        <span
          className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-[11px] font-bold tracking-wider transition-colors ${
            isFocused
              ? "bg-[#E85D2A] text-[#141413]"
              : "bg-[#141413]/10 text-[#141413]"
          }`}
        >
          {copied ? "COPIED ✓" : card.cta}
          {!copied && (
            <span className="transition-transform duration-200 group-hover:translate-x-0.5">
              {card.external ? "↗" : "→"}
            </span>
          )}
        </span>

        {card.secondaryCta && (
          <a
            data-secondary-link
            href={card.secondaryCta.href}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-[#141413]/20 px-3 py-2 font-mono text-[11px] font-semibold text-[#141413]/80 transition-colors hover:bg-[#141413] hover:text-[#ECEBE4]"
          >
            {card.secondaryCta.label}
          </a>
        )}
      </div>
    </article>
  );
}

export default NavCard;
