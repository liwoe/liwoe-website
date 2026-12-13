// @ts-nocheck
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import "./hover_cards.css";

const CARD_TYPES = [
  "small-card",
  "big-card",
  "small-card",
  "big-card",
  "small-card",
  "big-card",
  "small-card",
  "big-card",
] as const;

const MAX_CLOSE_DISTANCE_PX = 25;

const CLOSE_BEZIER: [number, number, number, number] = [0.15, 0.75, 0.35, 1];

const LERP_SPEED = 0.009;          // exponential damping per ms
const MIN_CLOSE_DURATION_MS = 450; // guaranteed smooth close even when flicking far away
const MIN_OPEN_DURATION_MS = 220;  // keeps opening snappy without teleporting
const MORPH_DURATION_MS = 600;

function distanceToRect(x: number, y: number, rect: DOMRect): number {
  const dx = Math.max(rect.left - x, 0, x - rect.right);
  const dy = Math.max(rect.top - y, 0, y - rect.bottom);
  return Math.hypot(dx, dy);
}

function cubicBezier(x1: number, y1: number, x2: number, y2: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    const u = 1 - mid;
    const bx = 3 * u * u * mid * x1 + 3 * u * mid * mid * x2 + mid * mid * mid;
    if (bx < x) lo = mid;
    else hi = mid;
  }
  const t = (lo + hi) / 2;
  const u = 1 - t;
  return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
}

function distanceToBox(
  x: number,
  y: number,
  box: { left: number; right: number; top: number; bottom: number }
): number {
  const dx = Math.max(box.left - x, 0, x - box.right);
  const dy = Math.max(box.top - y, 0, y - box.bottom);
  return Math.hypot(dx, dy);
}

export function HoverCards() {
  const groupRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const closingTimerRef = useRef<number | null>(null);

  // Animation state in refs -> zero React re-renders while scrubbing
  const isEngagedRef = useRef(false);
  const targetPRef = useRef(0);
  const currentPRef = useRef(0);

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [closingIndex, setClosingIndex] = useState<number | null>(null);
  const [expandStyle, setExpandStyle] = useState<CSSProperties>({});

  const computeExpandStyle = useCallback((index: number): CSSProperties => {
    const group = groupRef.current;
    const card = cardRefs.current[index];
    if (!group || !card) return {};

    const groupRect = group.getBoundingClientRect();
    const originX = groupRect.left + card.offsetLeft + card.offsetWidth / 2;
    const originY = groupRect.top + card.offsetTop + card.offsetHeight / 2;

    const dx = window.innerWidth / 2 - originX;
    const dy = window.innerHeight / 2 - originY;
    const targetWidth = Math.min(window.innerWidth * 0.85, 520);
    const scale = targetWidth / card.offsetWidth;

    return {
      transform: `translate(${dx}px, ${dy}px) rotate(0deg) scale(${scale})`,
      ["--expand-scale" as string]: scale,
    };
  }, []);

  const collapseExpanded = useCallback(() => {
    setExpandedIndex((prev) => {
      if (prev === null) return null;
      setClosingIndex(prev);
      if (closingTimerRef.current !== null) {
        window.clearTimeout(closingTimerRef.current);
      }
      closingTimerRef.current = window.setTimeout(() => {
        setClosingIndex(null);
      }, MORPH_DURATION_MS);
      return null;
    });
    setExpandStyle({});
  }, []);

  const toggleCard = (index: number) => {
    if (expandedIndex === index) {
      collapseExpanded();
      return;
    }
    isEngagedRef.current = true;
    targetPRef.current = 1;
    setHoveredIndex(null);
    setClosingIndex(null);
    setExpandStyle(computeExpandStyle(index));
    setExpandedIndex(index);
  };

  // Continuous rAF loop updating --p smoothly
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 50); // clamp to avoid jumps after tab switch
      lastTime = now;

      const diff = targetPRef.current - currentPRef.current;

      if (Math.abs(diff) > 0.0005) {
        // Smooth exponential pull toward targetP
        const rawStep = diff * (1 - Math.exp(-LERP_SPEED * dt));

        // Enforce minimum duration so fast flicks still glide smoothly
        const maxStep =
          diff < 0 ? dt / MIN_CLOSE_DURATION_MS : dt / MIN_OPEN_DURATION_MS;
        const clampedStep = Math.sign(rawStep) * Math.min(Math.abs(rawStep), maxStep);

        currentPRef.current += clampedStep;
        groupRef.current?.style.setProperty("--p", currentPRef.current.toFixed(4));
      } else if (currentPRef.current !== targetPRef.current) {
        currentPRef.current = targetPRef.current;
        groupRef.current?.style.setProperty("--p", String(currentPRef.current));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Re-center expanded card on resize
  useEffect(() => {
    if (expandedIndex === null) return;
    const onResize = () => setExpandStyle(computeExpandStyle(expandedIndex));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [expandedIndex, computeExpandStyle]);

  // Escape closes expanded card
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") collapseExpanded();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [collapseExpanded]);

  // Pointer tracking: highest-card highlight + Bézier distance-based closing
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (expandedIndex !== null) return;

      const group = groupRef.current;
      if (!group) return;

      // Pick the naturally topmost card under the pointer
      const hitElements = document.elementsFromPoint(e.clientX, e.clientY);
      let topCardIndex: number | null = null;

      for (const el of hitElements) {
        if (el instanceof HTMLElement && el.dataset.cardIndex !== undefined && group.contains(el)) {
          const idx = Number(el.dataset.cardIndex);
          if (topCardIndex === null || idx > topCardIndex) {
            topCardIndex = idx;
          }
        }
      }

      if (topCardIndex !== null) {
        isEngagedRef.current = true;
        targetPRef.current = 1;
        setHoveredIndex(topCardIndex);
        return;
      }

      setHoveredIndex(null);

      if (!isEngagedRef.current) return;

      // Fixed virtual bounding box of the fanned-out state (prevents closing feedback jitter)
      const rect = group.getBoundingClientRect();
      let minDist = Infinity;
      for (const card of cardRefs.current) {
        if (!card) continue;
        const d = distanceToRect(e.clientX, e.clientY, card.getBoundingClientRect());
        if (d < minDist) minDist = d;
      }

      if (minDist >= MAX_CLOSE_DISTANCE_PX) {
        isEngagedRef.current = false;
        targetPRef.current = 0;
      } else {
        const normalized = minDist / MAX_CLOSE_DISTANCE_PX;
        const easedClose = cubicBezier(...CLOSE_BEZIER, normalized);
        targetPRef.current = 1 - easedClose;
      }
    };

    const onDocumentLeave = () => {
      if (expandedIndex !== null) return;
      isEngagedRef.current = false;
      targetPRef.current = 0;
      setHoveredIndex(null);
    };

    window.addEventListener("pointermove", onPointerMove);
    document.addEventListener("mouseleave", onDocumentLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onDocumentLeave);
    };
  }, [expandedIndex]);

  useEffect(() => {
    return () => {
      if (closingTimerRef.current !== null) {
        window.clearTimeout(closingTimerRef.current);
      }
    };
  }, []);

  return (
    <>
      {expandedIndex !== null && (
        <div
          onClick={collapseExpanded}
          className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-sm transition-opacity"
        />
      )}

      <div className="grid place-items-center">
        <div ref={groupRef} className="card-group">
          {CARD_TYPES.map((type, index) => {
            const isExpanded = expandedIndex === index;
            const isHovered = hoveredIndex === index && expandedIndex === null;
            const isClosing = closingIndex === index;

            return (
              <div
                key={index}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                data-card-index={index}
                onClick={() => toggleCard(index)}
                style={isExpanded ? expandStyle : undefined}
                className={`${type} card ${isHovered ? "is-hovered" : ""} ${
                  isExpanded ? "is-expanded" : ""
                } ${isClosing ? "is-closing" : ""}`}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}

export default HoverCards;
