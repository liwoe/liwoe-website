import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { preloadRoute, loadDeckIndex, saveDeckIndex } from "../routes/loaders";
import type { NavCardItem } from "../data/nav_cards";
import BackgroundCanvas, {
  type EllipseMetrics,
  type StageBounds,
} from "./background_canvas";
import NavCard from "./nav_card";
import "./elliptical_deck.css";

interface EllipticalDeckProps {
  cards: NavCardItem[];
  initialIndex?: number;
  onNavigate: (href: string) => void | Promise<void>;
}

const SPLIT_BREAKPOINT = 900;
const DESKTOP_FOCUS_ANGLE_DEG = -128;
const DESKTOP_ANGLE_STEP_DEG = 28;
const MOBILE_FOCUS_ANGLE_DEG = -90;
const MOBILE_ANGLE_STEP_DEG = 26;

const WHEEL_SENSITIVITY = 0.0022;
const LERP_FACTOR = 0.12;

// Loads JetBrains Mono (matches kitty terminal); uses local install immediately when available
const TERMINAL_FONT_STYLES = `
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap');
.deck-terminal-font {
  font-family: "JetBrains Mono", "JetBrainsMono Nerd Font", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-feature-settings: "liga" 1, "calt" 1;
}
`;

export function EllipticalDeck({
  cards,
  initialIndex,
  onNavigate,
}: EllipticalDeckProps) {
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== "undefined" ? window.innerWidth : 1440,
    height: typeof window !== "undefined" ? window.innerHeight : 900,
  }));

  const isSplit = viewport.width >= SPLIT_BREAKPOINT;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const mobileTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const startIdx = useMemo(() => {
    const base = initialIndex ?? loadDeckIndex(cards.length);
    return Math.max(0, Math.min(Math.max(0, cards.length - 1), base));
  }, [initialIndex, cards.length]);

  const [stageRect, setStageRect] = useState<StageBounds>(() => ({
    left: isSplit ? Math.round(viewport.width * 0.35) : 0,
    top: isSplit ? 0 : 64,
    width: isSplit ? Math.round(viewport.width * 0.65) : viewport.width,
    height: isSplit ? viewport.height : Math.max(320, viewport.height - 124),
  }));

  const targetIndexRef = useRef(startIdx);
  const smoothIndexRef = useRef(startIdx);
  const snapTimerRef = useRef<number | null>(null);
  const touchStateRef = useRef<{
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    startIndex: number;
    lockedAxis: "x" | "y" | null;
    moved: boolean;
  } | null>(null);

  const [displayIndex, setDisplayIndex] = useState(startIdx);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const clampIndex = useCallback(
    (value: number) => Math.max(0, Math.min(Math.max(0, cards.length - 1), value)),
    [cards.length]
  );

  const scheduleSnap = useCallback(() => {
    if (snapTimerRef.current !== null) {
      window.clearTimeout(snapTimerRef.current);
    }
    snapTimerRef.current = window.setTimeout(() => {
      targetIndexRef.current = clampIndex(Math.round(targetIndexRef.current));
    }, 140);
  }, [clampIndex]);

  const jumpToCard = useCallback(
    (index: number) => {
      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
      }
      targetIndexRef.current = clampIndex(index);
    },
    [clampIndex]
  );

  const activateCard = useCallback(async (card: NavCardItem) => {
    if (card.copyValue) {
      try {
        await navigator.clipboard.writeText(card.copyValue);
        setCopiedId(card.id);
        window.setTimeout(
          () => setCopiedId((prev) => (prev === card.id ? null : prev)),
          1800
        );
        return;
      } catch {
        window.location.href = card.href;
        return;
      }
    }

    if (card.external) {
      window.open(card.href, "_blank", "noopener,noreferrer");
    } else {
      void saveDeckIndex(focusedIndex, cards.length);
      void onNavigate(card.href);
    }
  }, []);

  

  // Measure viewport & exact stage bounds so cards never overlap UI on any screen size
  useEffect(() => {
    const syncLayout = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setViewport({ width: vw, height: vh });

      const el = stageRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        setStageRect({
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        });
      }
    };

    syncLayout();
    window.addEventListener("resize", syncLayout);

    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncLayout) : null;
    if (observer && stageRef.current) {
      observer.observe(stageRef.current);
    }

    return () => {
      window.removeEventListener("resize", syncLayout);
      observer?.disconnect();
    };
  }, [isSplit]);

  // Global wheel & keyboard navigation
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-allow-native-scroll='true']")) return;

      e.preventDefault();
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      targetIndexRef.current = clampIndex(
        targetIndexRef.current + delta * WHEEL_SENSITIVITY
      );
      scheduleSnap();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        jumpToCard(Math.round(targetIndexRef.current) + 1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        jumpToCard(Math.round(targetIndexRef.current) - 1);
      } else if (e.key === "Enter") {
        const current = cards[Math.round(targetIndexRef.current)];
        if (current) {
          e.preventDefault();
          void activateCard(current);
        }
      } else if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < cards.length) {
          e.preventDefault();
          jumpToCard(idx);
        }
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
      }
    };
  }, [cards, clampIndex, scheduleSnap, jumpToCard, activateCard]);

  // Stage-scoped touch swipe (never conflicts with mobile link strip)
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      touchStateRef.current = {
        startX: t.clientX,
        startY: t.clientY,
        lastX: t.clientX,
        lastY: t.clientY,
        startIndex: Math.round(targetIndexRef.current),
        lockedAxis: null,
        moved: false,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      const state = touchStateRef.current;
      if (!state || e.touches.length !== 1) return;

      const t = e.touches[0];
      const totalDx = state.startX - t.clientX;
      const totalDy = state.startY - t.clientY;

      if (!state.moved && Math.hypot(totalDx, totalDy) < 6) return;

      state.moved = true;
      if (!state.lockedAxis) {
        state.lockedAxis = Math.abs(totalDx) >= Math.abs(totalDy) ? "x" : "y";
      }

      e.preventDefault();

      const stepDx = state.lastX - t.clientX;
      const stepDy = state.lastY - t.clientY;
      state.lastX = t.clientX;
      state.lastY = t.clientY;

      const delta = isSplit
        ? Math.abs(stepDy) >= Math.abs(stepDx)
          ? stepDy
          : stepDx
        : state.lockedAxis === "x"
          ? stepDx
          : stepDy;

      const sensitivity = isSplit ? 0.0045 : 0.0042;
      targetIndexRef.current = clampIndex(targetIndexRef.current + delta * sensitivity);
    };

    const onTouchEnd = () => {
      const state = touchStateRef.current;
      touchStateRef.current = null;
      if (!state || !state.moved) return;

      const deltaFromStart = targetIndexRef.current - state.startIndex;
      if (Math.abs(deltaFromStart) > 0.14 && Math.abs(deltaFromStart) < 0.65) {
        targetIndexRef.current = clampIndex(
          state.startIndex + Math.sign(deltaFromStart)
        );
      } else {
        targetIndexRef.current = clampIndex(Math.round(targetIndexRef.current));
      }
    };

    stageEl.addEventListener("touchstart", onTouchStart, { passive: true });
    stageEl.addEventListener("touchmove", onTouchMove, { passive: false });
    stageEl.addEventListener("touchend", onTouchEnd, { passive: true });
    stageEl.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      stageEl.removeEventListener("touchstart", onTouchStart);
      stageEl.removeEventListener("touchmove", onTouchMove);
      stageEl.removeEventListener("touchend", onTouchEnd);
      stageEl.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [isSplit, clampIndex]);

  // Smooth card interpolation
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const diff = targetIndexRef.current - smoothIndexRef.current;
      if (Math.abs(diff) > 0.0004) {
        smoothIndexRef.current += diff * LERP_FACTOR;
        setDisplayIndex(smoothIndexRef.current);
      } else if (smoothIndexRef.current !== targetIndexRef.current) {
        smoothIndexRef.current = targetIndexRef.current;
        setDisplayIndex(smoothIndexRef.current);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const focusedIndex = clampIndex(Math.round(displayIndex));
  const activeCard = cards[focusedIndex] ?? cards[0];

  // Persist focused card index so returning to the deck restores it
  useEffect(() => {
    saveDeckIndex(focusedIndex, cards.length);
  }, [focusedIndex, cards.length]);

  // Buffer focused card's route chunk ahead of time
  useEffect(() => {
    if (activeCard && !activeCard.external) {
      void preloadRoute(activeCard.href);
    }
  }, [activeCard]);

  useEffect(() => {
    if (activeCard && !activeCard.external) {
      void preloadRoute(activeCard.href);
    }
  }, [activeCard]);
  
  // Buffer card images during idle time so switching cards feels instant
  useEffect(() => {
    const urls = cards
      .map((c) => c.image)
      .filter((src): src is string => Boolean(src));
    if (urls.length === 0) return;

    const rafId = window.requestAnimationFrame(() => {
      urls.forEach((src) => {
        const img = new Image();
        img.decoding = "async";
        img.src = src;
        // Force bitmap decode off the main thread before the card enters view
        img.decode?.().catch(() => {});
      });
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [cards]);

  // Keep active link centered in the mobile horizontal nav strip
  useEffect(() => {
    if (isSplit) return;
    const tab = mobileTabRefs.current[focusedIndex];
    tab?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [focusedIndex, isSplit]);

  // Stage-local ellipse geometry
  const localEllipse = useMemo(() => {
    const w = Math.max(240, stageRect.width);
    const h = Math.max(260, stageRect.height);

    if (isSplit) {
      const focusDeg = DESKTOP_FOCUS_ANGLE_DEG;
      const focusRad = (focusDeg * Math.PI) / 180;
      const rx = Math.max(380, w * 0.72);
      const ry = Math.max(360, h * 0.76);
      const focusX = w * 0.46;
      const focusY = h * 0.5;
      const cx = focusX - rx * Math.cos(focusRad);
      const cy = focusY - ry * Math.sin(focusRad);
      const baseScale = Math.max(0.76, Math.min(1, h / 620, w / 660));

      return {
        cx,
        cy,
        rx,
        ry,
        focusDeg,
        focusRad,
        stepDeg: DESKTOP_ANGLE_STEP_DEG,
        baseScale,
      };
    }

    // Mobile: centered gentle arc strictly inside the clipped middle stage
    const focusDeg = MOBILE_FOCUS_ANGLE_DEG;
    const focusRad = (focusDeg * Math.PI) / 180;
    const rx = Math.max(w * 0.88, 320);
    const ry = Math.max(h * 0.95, 460);
    const focusX = w * 0.5;
    const focusY = h * 0.5;
    const cx = focusX;
    const cy = focusY + ry;
    const baseScale = Math.max(0.62, Math.min(0.94, (w - 36) / 385, (h - 28) / 510));

    return {
      cx,
      cy,
      rx,
      ry,
      focusDeg,
      focusRad,
      stepDeg: MOBILE_ANGLE_STEP_DEG,
      baseScale,
    };
  }, [stageRect.width, stageRect.height, isSplit]);

  // Viewport-space ellipse so BackgroundCanvas rails stay aligned with the card path
  const bgEllipse: EllipseMetrics = useMemo(
    () => ({
      width: viewport.width,
      height: viewport.height,
      cx: stageRect.left + localEllipse.cx,
      cy: stageRect.top + localEllipse.cy,
      rx: localEllipse.rx,
      ry: localEllipse.ry,
      focusAngleRad: localEllipse.focusRad,
    }),
    [viewport.width, viewport.height, stageRect.left, stageRect.top, localEllipse]
  );

  if (!cards.length || !activeCard) return null;

  return (
    <div className="relative flex h-[100dvh] w-screen flex-col overflow-hidden text-[#ede5d8] md:flex-row">
      <style>{TERMINAL_FONT_STYLES}</style>
      <BackgroundCanvas ellipse={bgEllipse} stageBounds={stageRect} />

      {/* MOBILE TOP BRAND ONLY (no header bar, no borders) */}
      {!isSplit && (
        <div className="deck-terminal-font relative z-20 flex shrink-0 items-center px-5 pt-4 pb-2">
          <div className="flex items-center gap-2.5">
            <img
              src="/profile.jpg"
              alt="liwoe"
              className="h-7 w-7 rounded-full border border-[#3e352d] object-cover"
            />
            <span className="text-[13.5px] font-medium tracking-[-0.01em] text-[#ede5d8]">
              liwoe
            </span>
          </div>
        </div>
      )}

      {/* DESKTOP LEFT SIDE — borderless, unified with the canvas, terminal typography */}
      {isSplit && (
        <aside className="deck-terminal-font relative z-20 flex h-full w-[clamp(330px,35vw,450px)] shrink-0 flex-col justify-between px-10 py-9 xl:px-14 xl:py-11">
          {/* Top-left identity only (no header chrome) */}
          <div className="flex items-center gap-3">
            <img
              src="/profile.jpg"
              alt="liwoe"
              className="h-8 w-8 rounded-full border border-[#3e352d] object-cover"
            />
            <span className="text-[14px] font-medium tracking-[-0.01em] text-[#ede5d8]">
              liwoe
            </span>
          </div>

          {/* Grounded intro + clean borderless navigation */}
          <div className="my-auto flex flex-col gap-10 pb-4">
            <div className="space-y-3.5">
              <h1 className="text-[22px] font-medium leading-[1.32] tracking-[-0.02em] text-[#f2ebe1] xl:text-[25px]">
                Hey, I'm Bernhard Käfer
              </h1>
              <p className="max-w-[36ch] text-[13px] leading-[1.7] text-[#a39788]">
                Currently I study CS at TU Wien. My free time goes into: hosting and server infrastructure, front end, microcontrollers and writing projects from scratch.
              </p>
            </div>

            {/* Clean typographic nav — no boxes, no table lines, no badges */}
            <nav aria-label="Portfolio sections" className="flex flex-col items-start gap-1">
              {cards.map((card, i) => {
                const active = i === focusedIndex;
                const isCopied = copiedId === card.id;
                const actionGlyph = isCopied
                  ? "copied"
                  : card.copyValue
                    ? "copy"
                    : card.external
                      ? "↗"
                      : "→";

                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      if (active) {
                        void activateCard(card);
                      } else {
                        jumpToCard(i);
                      }
                    }}
                    className="group flex cursor-pointer items-baseline gap-2.5 py-1.5 text-left transition-colors duration-150 focus:outline-none"
                  >
                    {/* Terminal prompt indicator */}
                    <span
                      aria-hidden="true"
                      className={`inline-block w-3 text-[14px] transition-all duration-150 ${
                        active
                          ? "translate-x-0 text-[#e07a47] opacity-100"
                          : "-translate-x-1 text-[#7d7266] opacity-0 group-hover:translate-x-0 group-hover:opacity-60"
                      }`}
                    >
                      ›
                    </span>

                    <span
                      className={`text-[11px] tabular-nums transition-colors duration-150 ${
                        active
                          ? "text-[#c88d5c]"
                          : "text-[#63594f] group-hover:text-[#9c9082]"
                      }`}
                    >
                      {card.index}
                    </span>

                    <span
                      className={`text-[14px] tracking-[-0.01em] transition-colors duration-150 xl:text-[14.5px] ${
                        active
                          ? "font-medium text-[#f4ede4]"
                          : "text-[#8e8275] group-hover:text-[#ddd3c5]"
                      }`}
                    >
                      {card.title}
                    </span>

                    {active && (
                      <span className="ml-1 text-[12px] text-[#c88d5c] transition-transform duration-150 group-hover:translate-x-0.5">
                        {actionGlyph}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Subtle bottom breathing spacer (keeps composition balanced without any footer) */}
          <div aria-hidden="true" className="h-4" />
        </aside>
      )}

      {/* DEDICATED CLIPPED CARD STAGE — cards dissolve smoothly and never touch UI */}
      <main
        ref={stageRef}
        aria-label="Interactive section cards"
        className="relative z-10 min-h-0 min-w-0 flex-1 touch-none overflow-hidden select-none"
        style={
          isSplit
            ? {
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0px, black 56px, black 100%)",
                maskImage:
                  "linear-gradient(to right, transparent 0px, black 56px, black 100%)",
              }
            : undefined
        }
      >
        {cards.map((card, index) => {
          const offset = displayIndex - index;
          const angleDeg =
            localEllipse.focusDeg - offset * localEllipse.stepDeg;
          const angleRad = (angleDeg * Math.PI) / 180;

          const x = localEllipse.cx + localEllipse.rx * Math.cos(angleRad);
          const y = localEllipse.cy + localEllipse.ry * Math.sin(angleRad);

          const rotateDeg = isSplit
            ? offset < 0
              ? -offset * 6
              : -offset * 11
            : -offset * 5;

          const absOffset = Math.abs(offset);
          const depthScale = Math.max(0.76, 1 - absOffset * 0.13);
          const finalScale = depthScale * localEllipse.baseScale;

          let opacity = 1;
          if (isSplit) {
            if (offset < -1.1) {
              opacity = Math.max(0, 1 - (-1.1 - offset) / 0.75);
            } else if (offset > 0.95) {
              opacity = Math.max(0, 1 - (offset - 0.95) / 0.65);
            }
          } else {
            if (absOffset > 0.85) {
              opacity = Math.max(0, 1 - (absOffset - 0.85) / 0.65);
            }
          }

          if (opacity <= 0.01) return null;

          const isFocused = focusedIndex === index && absOffset < 0.35;
          const zIndex = isFocused
            ? 30
            : Math.max(1, 20 - Math.round(absOffset * 6));

          return (
            <div
              key={card.id}
              style={{
                transform: `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${rotateDeg}deg) scale(${finalScale})`,
                opacity,
                zIndex,
              }}
              className="absolute top-0 left-0 will-change-transform hover:!z-40"
            >
              <NavCard
                card={card}
                isFocused={isFocused}
                priority={Math.abs(index - focusedIndex) <= 1}
                onFocusRequest={() => jumpToCard(index)}
                onNavigate={onNavigate}
              />
            </div>
          );
        })}
      </main>

      {/* MOBILE MINIMAL SECTION STRIP — borderless, no footer chrome, strictly below stage */}
      {!isSplit && (
        <nav
          aria-label="Portfolio sections"
          data-allow-native-scroll="true"
          className="deck-terminal-font relative z-20 flex shrink-0 items-center gap-5 overflow-x-auto px-5 pt-2 pb-[max(1.1rem,env(safe-area-inset-bottom))] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {cards.map((card, i) => {
            const active = i === focusedIndex;
            const isCopied = copiedId === card.id;

            return (
              <button
                key={card.id}
                ref={(el) => {
                  mobileTabRefs.current[i] = el;
                }}
                type="button"
                onClick={() => {
                  if (active) {
                    void activateCard(card);
                  } else {
                    jumpToCard(i);
                  }
                }}
                className="flex shrink-0 cursor-pointer items-baseline gap-1.5 py-1 text-[12.5px] transition-colors focus:outline-none"
              >
                {active && (
                  <span aria-hidden="true" className="text-[#e07a47]">
                    ›
                  </span>
                )}
                <span className={active ? "font-medium text-[#f4ede4]" : "text-[#7c7166]"}>
                  {card.title}
                </span>
                {active && isCopied && (
                  <span className="text-[11px] text-[#c88d5c]">copied</span>
                )}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}

export default EllipticalDeck;
