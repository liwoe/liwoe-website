import { useState } from "react";

interface ClipboardPenProps {
  scrollProgress: number;
}

export default function ClipboardPen({ scrollProgress }: ClipboardPenProps) {
  const [isClickedOut, setIsClickedOut] = useState(true);
  const [clickPulse, setClickPulse] = useState(false);

  // Subtle ink level inside the barrel window responds to reading progress
  const inkPercent = Math.max(18, Math.min(100, 100 - scrollProgress * 0.72));
  // Gentle natural angle shift as you scroll down
  const restTilt = 2.2 - (scrollProgress / 100) * 3.6;

  const handleClickPen = () => {
    setIsClickedOut((prev) => !prev);
    setClickPulse(true);
    window.setTimeout(() => setClickPulse(false), 380);
  };

  return (
    <div className="hidden lg:sticky lg:top-28 lg:flex lg:flex-col lg:items-center lg:self-start">
      <button
        type="button"
        onClick={handleClickPen}
        aria-pressed={isClickedOut}
        aria-label={
          isClickedOut ? "Retract desk pen tip" : "Click desk pen tip out"
        }
        title={isClickedOut ? "Click to retract pen" : "Click to extend pen"}
        className="group relative flex flex-col items-center outline-none focus-visible:ring-2 focus-visible:ring-[#D46A3E] focus-visible:ring-offset-4 focus-visible:ring-offset-[#EAE2D3] rounded-full"
      >
        {/* Tiny tactile "click" feedback tag */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -top-6 font-mono text-[10px] font-semibold tracking-wider text-[#9A4A28] transition-all duration-300 ${
            clickPulse ? "-translate-y-1 opacity-100" : "translate-y-1 opacity-0"
          }`}
        >
          click!
        </span>

        {/* Desk Pen SVG */}
        <svg
          viewBox="0 0 64 340"
          className="h-[315px] w-[54px] overflow-visible drop-shadow-[8px_14px_12px_rgba(33,24,18,0.28)] transition-transform duration-300 ease-out group-hover:-translate-y-1"
          style={{ transform: `rotate(${restTilt}deg)` }}
        >
          <defs>
            {/* Espresso lacquer barrel gradient */}
            <linearGradient id="pen-barrel" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1B1410" />
              <stop offset="28%" stopColor="#3B2D25" />
              <stop offset="52%" stopColor="#2A201A" />
              <stop offset="82%" stopColor="#1D1612" />
              <stop offset="100%" stopColor="#120D0A" />
            </linearGradient>

            {/* Brushed brass hardware gradient */}
            <linearGradient id="pen-brass" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8E6C44" />
              <stop offset="30%" stopColor="#E9D6B9" />
              <stop offset="58%" stopColor="#C4A073" />
              <stop offset="100%" stopColor="#7C5C38" />
            </linearGradient>

            {/* Terracotta accent band */}
            <linearGradient id="pen-terracotta" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9C4321" />
              <stop offset="35%" stopColor="#E17C52" />
              <stop offset="68%" stopColor="#C65C32" />
              <stop offset="100%" stopColor="#7E351A" />
            </linearGradient>

            {/* Steel writing tip gradient */}
            <linearGradient id="pen-steel" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6D6A66" />
              <stop offset="38%" stopColor="#F5F3EF" />
              <stop offset="100%" stopColor="#4A4744" />
            </linearGradient>
          </defs>

          {/* 1. Top Click Plunger (slides down when clicked out) */}
          <g
            className="transition-transform duration-200 ease-out"
            style={{ transform: `translateY(${isClickedOut ? 8 : 0}px)` }}
          >
            <rect
              x="25"
              y="8"
              width="14"
              height="19"
              rx="4"
              fill="url(#pen-brass)"
              stroke="#684D2E"
              strokeWidth="0.8"
            />
            <rect
              x="23"
              y="22"
              width="18"
              height="6"
              rx="2"
              fill="url(#pen-brass)"
            />
          </g>

          {/* 2. Top Collar */}
          <rect
            x="21"
            y="28"
            width="22"
            height="10"
            rx="3"
            fill="url(#pen-brass)"
            stroke="#684D2E"
            strokeWidth="0.7"
          />

          {/* 3. Main Espresso Barrel */}
          <rect
            x="20"
            y="37"
            width="24"
            height="214"
            rx="4"
            fill="url(#pen-barrel)"
            stroke="#16100D"
            strokeWidth="0.9"
          />

          {/* Subtle specular lacquer reflection stripe */}
          <rect
            x="25"
            y="42"
            width="2.5"
            height="202"
            rx="1.25"
            fill="#FAF7F2"
            opacity="0.13"
          />

          {/* 4. Terracotta Signature Ring */}
          <rect x="20" y="96" width="24" height="7" fill="url(#pen-terracotta)" />
          <rect x="20" y="94.5" width="24" height="1.5" fill="url(#pen-brass)" />
          <rect x="20" y="103" width="24" height="1.5" fill="url(#pen-brass)" />

          {/* 5. Ink-Level Window (tracks document scroll progress) */}
          <rect
            x="28"
            y="124"
            width="8"
            height="64"
            rx="4"
            fill="#140F0C"
            stroke="#9C7A52"
            strokeWidth="0.9"
          />
          <rect
            x="29.3"
            y={125.5 + (61 * (100 - inkPercent)) / 100}
            width="5.4"
            height={(61 * inkPercent) / 100}
            rx="2.7"
            fill="#D46A3E"
            className="transition-all duration-150 ease-out"
          />
          {/* Tiny glass glare over ink window */}
          <rect
            x="30"
            y="128"
            width="1.3"
            height="56"
            rx="0.65"
            fill="#FAF7F2"
            opacity="0.32"
          />

          {/* 6. Pocket Clip along right side */}
          <path
            d="M43 34 H48 C50.5 34 51.5 36 51.5 38.5 V116 C51.5 119 49.8 121 47.6 121 C45.8 121 44.5 119.5 44.5 117.5 V42 H43 Z"
            fill="url(#pen-brass)"
            stroke="#684D2E"
            strokeWidth="0.8"
          />

          {/* 7. Knurled Brass Grip Band */}
          <rect
            x="20"
            y="222"
            width="24"
            height="28"
            fill="url(#pen-brass)"
            stroke="#684D2E"
            strokeWidth="0.7"
          />
          {Array.from({ length: 6 }).map((_, i) => (
            <line
              key={i}
              x1="21"
              y1={226 + i * 4}
              x2="43"
              y2={226 + i * 4}
              stroke="#5D4327"
              strokeOpacity="0.45"
              strokeWidth="0.8"
            />
          ))}

          {/* 8. Retractable Ballpoint Tip (slides out when clicked) */}
          <g
            className="transition-transform duration-200 ease-out"
            style={{ transform: `translateY(${isClickedOut ? 9 : 0}px)` }}
          >
            <path d="M29.4 295 L32 312 L34.6 295 Z" fill="url(#pen-steel)" />
            <circle cx="32" cy="312.5" r="1.4" fill="#1E1714" />
          </g>

          {/* 9. Tapered Brass Nose Cone (drawn over tip base so tip slides cleanly inside) */}
          <path
            d="M20 250 H44 L36.5 298 H27.5 Z"
            fill="url(#pen-brass)"
            stroke="#684D2E"
            strokeWidth="0.8"
          />
          <rect
            x="27.2"
            y="296"
            width="9.6"
            height="4"
            rx="1.5"
            fill="url(#pen-steel)"
          />
        </svg>

        <span className="mt-2 font-mono text-[9.5px] tracking-wider text-[#7A685B] opacity-75 transition-opacity group-hover:opacity-100">
          {isClickedOut ? "ready" : "retracted"}
        </span>
      </button>
    </div>
  );
}
