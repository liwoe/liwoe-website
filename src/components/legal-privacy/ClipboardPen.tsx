import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from "react";

interface ClipboardPenProps {
  containerRef: RefObject<HTMLDivElement | null>;
  scrollProgress: number;
  initialPosition: { x: number; y: number } | null;
  showMoveHint: boolean;
  onFirstMove: () => void;
  onDrawStart: (clientX: number, clientY: number) => void;
  onDrawMove: (clientX: number, clientY: number) => void;
  onDrawEnd: () => void;
}

export const PEN_WIDTH = 78;
export const PEN_HEIGHT = 392;

export default function ClipboardPen({
  containerRef,
  scrollProgress,
  initialPosition,
  showMoveHint,
  onFirstMove,
  onDrawStart,
  onDrawMove,
  onDrawEnd,
}: ClipboardPenProps) {
  // Extracted / extended by default so dragging draws immediately
  const [isExtended, setIsExtended] = useState(true);
  const [hasClickedPlunger, setHasClickedPlunger] = useState(false);
  const [clickPulse, setClickPulse] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hasCustomPos, setHasCustomPos] = useState(false);
  const [position, setPosition] = useState<{ x: number; y: number }>(
    () => initialPosition ?? { x: 0, y: 0 }
  );

  const penRootRef = useRef<HTMLDivElement | null>(null);
  const tipAnchorRef = useRef<HTMLSpanElement | null>(null);

  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    offsetX: number;
    offsetY: number;
    startClientX: number;
    startClientY: number;
    tipOffsetX: number;
    tipOffsetY: number;
    movedEnough: boolean;
    drawing: boolean;
  } | null>(null);

  // Follow clipboard dock placement until the user manually drags the pen
  useEffect(() => {
    if (!hasCustomPos && initialPosition) {
      setPosition(initialPosition);
    }
  }, [hasCustomPos, initialPosition]);

  const inkPercent = Math.max(18, Math.min(100, 100 - scrollProgress * 0.72));

  const handleBodyPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();

    const containerRect = containerRef.current?.getBoundingClientRect();
    const rootRect = penRootRef.current?.getBoundingClientRect();
    const tipRect = tipAnchorRef.current?.getBoundingClientRect();
    if (!containerRect || !rootRect || !tipRect) return;

    e.currentTarget.setPointerCapture(e.pointerId);

    const pointerX = e.clientX - containerRect.left;
    const pointerY = e.clientY - containerRect.top;

    const tipOffsetX = tipRect.left + tipRect.width * 0.5 - rootRect.left;
    const tipOffsetY = tipRect.top + tipRect.height * 0.5 - rootRect.top;

    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      offsetX: pointerX - position.x,
      offsetY: pointerY - position.y,
      startClientX: e.clientX,
      startClientY: e.clientY,
      tipOffsetX,
      tipOffsetY,
      movedEnough: false,
      drawing: false,
    };

    setIsDragging(true);
  };

  const handleBodyPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const containerRect = containerRef.current?.getBoundingClientRect();
    if (!drag || !drag.active || drag.pointerId !== e.pointerId || !containerRect) {
      return;
    }

    const nextX = e.clientX - containerRect.left - drag.offsetX;
    const nextY = e.clientY - containerRect.top - drag.offsetY;

    const movedDist = Math.hypot(
      e.clientX - drag.startClientX,
      e.clientY - drag.startClientY
    );

    if (!drag.movedEnough && movedDist > 4) {
      drag.movedEnough = true;
      setHasCustomPos(true);
      onFirstMove();

      if (isExtended) {
        drag.drawing = true;
        onDrawStart(
          containerRect.left + position.x + drag.tipOffsetX,
          containerRect.top + position.y + drag.tipOffsetY
        );
      }
    }

    setPosition({ x: nextX, y: nextY });

    if (drag.drawing) {
      onDrawMove(
        containerRect.left + nextX + drag.tipOffsetX,
        containerRect.top + nextY + drag.tipOffsetY
      );
    }
  };

  const finishDrag = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || !drag.active || drag.pointerId !== e.pointerId) return;

    if (drag.drawing) {
      onDrawEnd();
    }

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    dragStateRef.current = null;
    setIsDragging(false);
  };

  const handleTogglePlunger = () => {
    setIsExtended((prev) => !prev);
    setHasClickedPlunger(true);
    setClickPulse(true);
    window.setTimeout(() => setClickPulse(false), 380);
  };

  if (!initialPosition && !hasCustomPos) return null;

  return (
    <div
      ref={penRootRef}
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        width: `${PEN_WIDTH}px`,
        height: `${PEN_HEIGHT}px`,
      }}
      className="absolute left-0 top-0 z-50 select-none touch-none"
    >
      {/* "move me" Speech Bubble — sits cleanly below the rubber & disappears once either tool moves */}
      {showMoveHint && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[calc(100%-6px)] top-[212px] flex items-center"
        >
          <div className="relative whitespace-nowrap rounded-xl border border-[#2B211C]/25 bg-[#FCFBF8] px-3 py-1.5 font-mono text-[11px] font-semibold tracking-tight text-[#1E1714] shadow-[0_10px_22px_-12px_rgba(33,24,18,0.42)]">
            move me
            <span className="absolute -right-[6px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 border-r border-t border-[#2B211C]/25 bg-[#FCFBF8]" />
          </div>
        </div>
      )}

      {/* Draggable Pen Body (dragging moves/draws; does NOT toggle nib) */}
      <div
        onPointerDown={handleBodyPointerDown}
        onPointerMove={handleBodyPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        aria-label="Draggable desk pen"
        className={`relative h-full w-full ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <svg
          viewBox="0 0 78 392"
          className={`h-full w-full overflow-visible transition-[filter] duration-200 ${
            isDragging
              ? "drop-shadow-[14px_22px_18px_rgba(28,19,14,0.34)]"
              : "drop-shadow-[8px_14px_12px_rgba(28,19,14,0.26)]"
          }`}
        >
          <defs>
            {/* Espresso lacquer barrel gradient */}
            <linearGradient id="pen-barrel-lg" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1B1410" />
              <stop offset="28%" stopColor="#3E2F26" />
              <stop offset="52%" stopColor="#2A201A" />
              <stop offset="82%" stopColor="#1D1612" />
              <stop offset="100%" stopColor="#120D0A" />
            </linearGradient>

            {/* Brushed brass hardware gradient */}
            <linearGradient id="pen-brass-lg" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8E6C44" />
              <stop offset="30%" stopColor="#EBD8BB" />
              <stop offset="58%" stopColor="#C4A073" />
              <stop offset="100%" stopColor="#7C5C38" />
            </linearGradient>

            {/* Terracotta accent band */}
            <linearGradient
              id="pen-terracotta-lg"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#9C4321" />
              <stop offset="35%" stopColor="#E17C52" />
              <stop offset="68%" stopColor="#C65C32" />
              <stop offset="100%" stopColor="#7E351A" />
            </linearGradient>

            {/* Steel writing tip gradient */}
            <linearGradient id="pen-steel-lg" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6D6A66" />
              <stop offset="38%" stopColor="#F5F3EF" />
              <stop offset="100%" stopColor="#4A4744" />
            </linearGradient>
          </defs>

          {/* 1. Top Click Plunger (slides down when extended) */}
          <g
            className="transition-transform duration-200 ease-out"
            style={{ transform: `translateY(${isExtended ? 10 : 0}px)` }}
          >
            <rect
              x="30"
              y="8"
              width="18"
              height="24"
              rx="5"
              fill="url(#pen-brass-lg)"
              stroke="#684D2E"
              strokeWidth="0.9"
            />
            <rect
              x="27.5"
              y="26"
              width="23"
              height="7"
              rx="2.5"
              fill="url(#pen-brass-lg)"
            />
          </g>

          {/* 2. Top Collar */}
          <rect
            x="25"
            y="34"
            width="28"
            height="12"
            rx="3.5"
            fill="url(#pen-brass-lg)"
            stroke="#684D2E"
            strokeWidth="0.8"
          />

          {/* 3. Main Chunky Espresso Barrel */}
          <rect
            x="23.5"
            y="45"
            width="31"
            height="242"
            rx="5"
            fill="url(#pen-barrel-lg)"
            stroke="#16100D"
            strokeWidth="1"
          />

          {/* Specular lacquer reflection */}
          <rect
            x="29.5"
            y="51"
            width="3.2"
            height="228"
            rx="1.6"
            fill="#FAF7F2"
            opacity="0.14"
          />

          {/* 4. Terracotta Signature Ring */}
          <rect
            x="23.5"
            y="112"
            width="31"
            height="9"
            fill="url(#pen-terracotta-lg)"
          />
          <rect
            x="23.5"
            y="110"
            width="31"
            height="2"
            fill="url(#pen-brass-lg)"
          />
          <rect
            x="23.5"
            y="121"
            width="31"
            height="2"
            fill="url(#pen-brass-lg)"
          />

          {/* 5. Ink-Level Window (tracks page scroll progress) */}
          <rect
            x="33.5"
            y="144"
            width="11"
            height="76"
            rx="5.5"
            fill="#140F0C"
            stroke="#9C7A52"
            strokeWidth="1"
          />
          <rect
            x="35.3"
            y={146 + (72 * (100 - inkPercent)) / 100}
            width="7.4"
            height={(72 * inkPercent) / 100}
            rx="3.7"
            fill="#D46A3E"
            className="transition-all duration-150 ease-out"
          />
          <rect
            x="36.2"
            y="149"
            width="1.6"
            height="66"
            rx="0.8"
            fill="#FAF7F2"
            opacity="0.32"
          />

          {/* 6. Pocket Clip along right side */}
          <path
            d="M53.5 41 H60 C63 41 64.5 43.2 64.5 46.5 V138 C64.5 141.5 62.4 144 59.6 144 C57.2 144 55.5 142 55.5 139.5 V50 H53.5 Z"
            fill="url(#pen-brass-lg)"
            stroke="#684D2E"
            strokeWidth="0.9"
          />

          {/* 7. Knurled Brass Grip Band */}
          <rect
            x="23.5"
            y="254"
            width="31"
            height="34"
            fill="url(#pen-brass-lg)"
            stroke="#684D2E"
            strokeWidth="0.8"
          />
          {Array.from({ length: 7 }).map((_, i) => (
            <line
              key={i}
              x1="24.5"
              y1={259 + i * 4.5}
              x2="53.5"
              y2={259 + i * 4.5}
              stroke="#5D4327"
              strokeOpacity="0.45"
              strokeWidth="0.9"
            />
          ))}

          {/* 8. Retractable Ballpoint Tip (slides cleanly out of nose cone) */}
          <g
            className="transition-transform duration-200 ease-out"
            style={{ transform: `translateY(${isExtended ? 14 : 0}px)` }}
          >
            <path d="M35.4 338 L39 361 L42.6 338 Z" fill="url(#pen-steel-lg)" />
            <circle cx="39" cy="361.5" r="1.9" fill="#1E1714" />
          </g>

          {/* 9. Tapered Brass Nose Cone */}
          <path
            d="M23.5 288 H54.5 L45 344 H33 Z"
            fill="url(#pen-brass-lg)"
            stroke="#684D2E"
            strokeWidth="0.9"
          />
          <rect
            x="32.6"
            y="341"
            width="12.8"
            height="5"
            rx="1.8"
            fill="url(#pen-steel-lg)"
          />
        </svg>

        {/* Exact ballpoint tip anchor for sub-pixel ink alignment */}
        <span
          ref={tipAnchorRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-[39px] top-[375.5px] h-1 w-1 -translate-x-1/2 -translate-y-1/2"
        />

        {/* CLICKABLE TOP PLUNGER ONLY — dotted circle & label disappear after first click, cursor-pointer remains */}
        <button
          type="button"
          onPointerDown={(e) => {
            // Prevent dragging when clicking the top plunger
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
            handleTogglePlunger();
          }}
          aria-pressed={isExtended}
          aria-label={
            isExtended
              ? "Click pen plunger to retract nib"
              : "Click pen plunger to extend nib"
          }
          title={
            isExtended
              ? "Click to retract pen (stop drawing)"
              : "Click to extend pen (start drawing)"
          }
          className="group/clicker absolute left-1/2 top-[2px] flex h-[44px] w-[44px] -translate-x-1/2 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#D46A3E]"
        >
          {/* Dotted circle + micro cue — shown only until the user clicks once */}
          {!hasClickedPlunger && (
            <>
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border-[1.5px] border-dashed border-[#B8522D]/80 bg-[#D46A3E]/[0.10] transition-transform duration-200 group-hover/clicker:scale-105 group-hover/clicker:border-[#D46A3E] group-hover/clicker:bg-[#D46A3E]/20"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[calc(100%+6px)] whitespace-nowrap rounded-md border border-[#2B211C]/20 bg-[#FCFBF8]/95 px-2 py-0.5 font-mono text-[9.5px] font-semibold tracking-wide text-[#5C4A3F] shadow-sm transition-colors group-hover/clicker:border-[#D46A3E] group-hover/clicker:text-[#A44A26]"
              >
                click · ink on
              </span>
            </>
          )}

          {/* Subtle tactile "click!" pop whenever toggled */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -right-10 top-1 font-mono text-[10px] font-bold tracking-wider text-[#9A4A28] transition-all duration-300 ${
              clickPulse
                ? "-translate-y-1 opacity-100"
                : "translate-y-1 opacity-0"
            }`}
          >
            click!
          </span>
        </button>
      </div>
    </div>
  );
}
