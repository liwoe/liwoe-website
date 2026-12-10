import { memo, useEffect, useRef, useState } from "react";
import type { NavCardItem } from "../data/nav_cards";

interface NavCardProps {
  card: NavCardItem;
  isFocused: boolean;
  priority?: boolean;
  onFocusRequest: () => void;
  onNavigate: (href: string) => void | Promise<void>;
}

function CardGraphic({
  card,
  priority = false,
}: {
  card: NavCardItem;
  priority?: boolean;
}) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [card.image]);

  if (card.variant === "image" && card.image) {
    return (
      <div className="relative h-full w-full bg-[#F6F2EB] [contain:strict]">
        <img
          ref={imgRef}
          src={card.image}
          alt={card.title}
          draggable={false}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          onLoad={() => setLoaded(true)}
          className={`h-full w-full transform-gpu object-cover object-center transition-opacity duration-300 [backface-visibility:hidden] ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>
    );
  }

  switch (card.variant) {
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
    default:
      return null;
  }
}

function NavCardInner({
  card,
  isFocused,
  priority = false,
  onFocusRequest,
  onNavigate,
}: NavCardProps) {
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
        void onNavigate(card.href);
      }
      return;
    }

    if (card.external) {
      window.open(card.href, "_blank", "noopener,noreferrer");
    } else {
      void onNavigate(card.href);
    }
  };

  return (
    <article
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      style={isFocused ? { viewTransitionName: "active-card" } : undefined}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          handleCardClick(e as unknown as React.MouseEvent);
        }
      }}
      className={`group relative flex h-[clamp(440px,62vh,545px)] w-[clamp(340px,27vw,430px)] transform-gpu cursor-pointer flex-col justify-between rounded-[24px] border bg-[#ECEBE4] p-6 text-[#141413] transition-[transform,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] select-none will-change-transform [backface-visibility:hidden] [contain:layout_paint] hover:scale-[1.06] sm:p-7 ${
        isFocused
          ? "border-[#E85D2A] shadow-[0_24px_65px_rgba(0,0,0,0.65)]"
          : "border-[#141413]/20 shadow-[0_18px_45px_rgba(0,0,0,0.55)]"
      }`}
    >
      {/* Cheap GPU-composited dim overlay */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 rounded-[24px] bg-black/15 transition-opacity duration-300 ${
          isFocused ? "opacity-0" : "opacity-100 group-hover:opacity-0"
        }`}
      />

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
        <CardGraphic card={card} priority={priority || isFocused} />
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

export const NavCard = memo(
  NavCardInner,
  (prev, next) =>
    prev.card === next.card &&
    prev.isFocused === next.isFocused &&
    prev.priority === next.priority &&
    prev.onNavigate === next.onNavigate
);

export default NavCard;
