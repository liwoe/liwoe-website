import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from "react";

interface ClipboardRubberProps {
  containerRef: RefObject<HTMLDivElement | null>;
  initialPosition: { x: number; y: number } | null;
  eraseRadius: number;
  showMoveHint: boolean;
  onFirstMove: () => void;
  onEraseStart: (clientX: number, clientY: number) => void;
  onEraseMove: (clientX: number, clientY: number) => void;
  onEraseEnd: () => void;
}

export const RUBBER_WIDTH = 68;
export const RUBBER_HEIGHT = 104;

// Exact center of the top coral erasing head inside the 68x104 SVG
const ERASE_TIP_X = 34;
const ERASE_TIP_Y = 16;

export default function ClipboardRubber({
  containerRef,
  initialPosition,
  eraseRadius,
  showMoveHint,
  onFirstMove,
  onEraseStart,
  onEraseMove,
  onEraseEnd,
}: ClipboardRubberProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [hasCustomPos, setHasCustomPos] = useState(false);
  const [position, setPosition] = useState<{ x: number; y: number }>(
    () => initialPosition ?? { x: 0, y: 0 }
  );

  const rootRef = useRef<HTMLDivElement | null>(null);
  const contactRef = useRef<HTMLSpanElement | null>(null);

  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    offsetX: number;
    offsetY: number;
    startClientX: number;
    startClientY: number;
    contactOffsetX: number;
    contactOffsetY: number;
    movedEnough: boolean;
  } | null>(null);

  // Follow clipboard dock placement until manually dragged
  useEffect(() => {
    if (!hasCustomPos && initialPosition) {
      setPosition(initialPosition);
    }
  }, [hasCustomPos, initialPosition]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();

    const containerRect = containerRef.current?.getBoundingClientRect();
    const rootRect = rootRef.current?.getBoundingClientRect();
    const contactRect = contactRef.current?.getBoundingClientRect();
    if (!containerRect || !rootRect || !contactRect) return;

    e.currentTarget.setPointerCapture(e.pointerId);

    const pointerX = e.clientX - containerRect.left;
    const pointerY = e.clientY - containerRect.top;

    const contactOffsetX =
      contactRect.left + contactRect.width * 0.5 - rootRect.left;
    const contactOffsetY =
      contactRect.top + contactRect.height * 0.5 - rootRect.top;

    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      offsetX: pointerX - position.x,
      offsetY: pointerY - position.y,
      startClientX: e.clientX,
      startClientY: e.clientY,
      contactOffsetX,
      contactOffsetY,
      movedEnough: false,
    };

    setIsDragging(true);
    onEraseStart(
      containerRect.left + position.x + contactOffsetX,
      containerRect.top + position.y + contactOffsetY
    );
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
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
    }

    setPosition({ x: nextX, y: nextY });
    onEraseMove(
      containerRect.left + nextX + drag.contactOffsetX,
      containerRect.top + nextY + drag.contactOffsetY
    );
  };

  const finishDrag = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || !drag.active || drag.pointerId !== e.pointerId) return;

    onEraseEnd();

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    dragStateRef.current = null;
    setIsDragging(false);
  };

  if (!initialPosition && !hasCustomPos) return null;

  const diameter = eraseRadius * 2;

  return (
    <div
      ref={rootRef}
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        width: `${RUBBER_WIDTH}px`,
        height: `${RUBBER_HEIGHT}px`,
      }}
      className="absolute left-0 top-0 z-50 select-none touch-none"
    >
      {/* "move me" Speech Bubble — disappears as soon as either tool is moved */}
      {showMoveHint && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[calc(100%+8px)] top-1/2 -translate-y-1/2"
        >
          <div className="relative whitespace-nowrap rounded-xl border border-[#2B211C]/25 bg-[#FCFBF8] px-3 py-1.5 font-mono text-[11px] font-semibold tracking-tight text-[#1E1714] shadow-[0_10px_22px_-12px_rgba(33,24,18,0.42)]">
            move me
            <span className="absolute -right-[6px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 border-r border-t border-[#2B211C]/25 bg-[#FCFBF8]" />
          </div>
        </div>
      )}

      {/* Draggable Two-Tone Vinyl Drafting Eraser */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        aria-label="Draggable eraser rubber"
        title="Drag top of rubber over ink to erase"
        className={`group/rubber relative h-full w-full ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Transparent erase-radius preview circle locked to the top erasing edge */}
        <span
          aria-hidden="true"
          style={{
            left: `${ERASE_TIP_X}px`,
            top: `${ERASE_TIP_Y}px`,
            width: `${diameter}px`,
            height: `${diameter}px`,
          }}
          className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-150 ${
            isDragging
              ? "border-[#B8522D]/60 bg-[#D46A3E]/[0.16] opacity-100"
              : "border-dashed border-[#B8522D]/45 bg-[#D46A3E]/[0.08] opacity-60 group-hover/rubber:opacity-90"
          }`}
        />

        {/* Exact erasing contact point at the top of the rubber */}
        <span
          ref={contactRef}
          aria-hidden="true"
          style={{
            left: `${ERASE_TIP_X}px`,
            top: `${ERASE_TIP_Y}px`,
          }}
          className="pointer-events-none absolute h-1 w-1 -translate-x-1/2 -translate-y-1/2"
        />

        {/* Pivot around the top erasing tip so tilt never shifts the contact zone */}
        <svg
          viewBox="0 0 68 104"
          style={{ transformOrigin: `${ERASE_TIP_X}px ${ERASE_TIP_Y}px` }}
          className={`relative z-10 h-full w-full overflow-visible transition-transform duration-150 ${
            isDragging
              ? "-rotate-6 scale-[1.03] drop-shadow-[12px_18px_14px_rgba(28,19,14,0.32)]"
              : "rotate-1 drop-shadow-[6px_11px_10px_rgba(28,19,14,0.24)]"
          }`}
        >
          <defs>
            {/* Top warm terracotta-coral rubber block */}
            <linearGradient id="rubber-coral" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B8624B" />
              <stop offset="22%" stopColor="#DC886E" />
              <stop offset="78%" stopColor="#C97359" />
              <stop offset="100%" stopColor="#9C4D38" />
            </linearGradient>

            {/* Bottom soft ivory vinyl rubber */}
            <linearGradient id="rubber-ivory" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#DCD2C2" />
              <stop offset="20%" stopColor="#FAF6EE" />
              <stop offset="80%" stopColor="#EDE5D7" />
              <stop offset="100%" stopColor="#CFC3B0" />
            </linearGradient>

            {/* Espresso cardboard sleeve */}
            <linearGradient id="rubber-sleeve" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1B1410" />
              <stop offset="25%" stopColor="#352821" />
              <stop offset="75%" stopColor="#261D18" />
              <stop offset="100%" stopColor="#140E0B" />
            </linearGradient>
          </defs>

          {/* Bottom Ivory Eraser End */}
          <rect
            x="9"
            y="62"
            width="50"
            height="36"
            rx="8"
            fill="url(#rubber-ivory)"
            stroke="#8B7C6E"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <path
            d="M15 94 H53"
            stroke="#FFFFFF"
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Top Terracotta Ink-Eraser End (active erasing surface) */}
          <rect
            x="9"
            y="6"
            width="50"
            height="34"
            rx="8"
            fill="url(#rubber-coral)"
            stroke="#7A3C2B"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <path
            d="M15 10 H53"
            stroke="#FDE7DC"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Protective Espresso Paper Sleeve */}
          <rect
            x="6.5"
            y="26"
            width="55"
            height="52"
            rx="3.5"
            fill="url(#rubber-sleeve)"
            stroke="#120C09"
            strokeWidth="1"
          />

          {/* Brass foil trim lines on sleeve */}
          <line
            x1="8"
            y1="31.5"
            x2="60"
            y2="31.5"
            stroke="#D29B73"
            strokeOpacity="0.65"
            strokeWidth="0.9"
          />
          <line
            x1="8"
            y1="72.5"
            x2="60"
            y2="72.5"
            stroke="#D29B73"
            strokeOpacity="0.65"
            strokeWidth="0.9"
          />

          {/* Embossed Sleeve Stamp */}
          <text
            x="34"
            y="47"
            textAnchor="middle"
            fontSize="7.5"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fontWeight="700"
            letterSpacing="1.6"
            fill="#F2E7D8"
          >
            ERASER
          </text>
          <text
            x="34"
            y="60"
            textAnchor="middle"
            fontSize="11"
            fontFamily="Georgia, serif"
            fill="#D46A3E"
          >
            §
          </text>
          <text
            x="34"
            y="68.5"
            textAnchor="middle"
            fontSize="5.5"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            letterSpacing="1.2"
            fill="#B7A392"
          >
            SOFT VINYL
          </text>
        </svg>
      </div>
    </div>
  );
}
