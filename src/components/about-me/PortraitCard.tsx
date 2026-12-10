import { useState } from "react";
import { ABOUT } from "../../data/about";

export default function PortraitCard() {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [hovered, setHovered] = useState(false);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 12,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handleLeave = () => {
    setHovered(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  return (
    <div
      className="relative mx-auto w-full max-w-[320px] [perspective:1000px] lg:ml-auto lg:mr-0"
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {/* Subtle decorative tape strip at top */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-3 left-1/2 z-20 h-6 w-20 -translate-x-1/2 -rotate-2 rounded-xs bg-[#E3D5C1]/85 shadow-xs backdrop-blur-xs"
      />

      <figure
        style={{
          transform: hovered
            ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) rotate(0deg) scale(1.02)`
            : "rotateX(0deg) rotateY(0deg) rotate(2deg) scale(1)",
        }}
        className="relative overflow-hidden rounded-2xl border border-[#2B211C]/12 bg-[#FAF8F3] p-3 pb-5 shadow-[0_18px_40px_-18px_rgba(43,33,28,0.32)] transition-transform duration-300 ease-out"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#DCD5C8]">
          <img
            src={ABOUT.portraitUrl}
            alt={ABOUT.name}
            className="h-full w-full object-cover transition-transform duration-500 ease-out"
            style={{
              transform: hovered ? "scale(1.04)" : "scale(1)",
              filter: "contrast(1.02) saturate(0.92) sepia(0.08)",
            }}
          />

          {/* Soft warm studio sheen following pointer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: hovered ? 0.55 : 0,
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 245, 232, 0.55), transparent 58%)`,
            }}
          />
        </div>

        <figcaption className="mt-3.5 px-1">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-xs font-medium text-[#2B211C]">
              {ABOUT.name}
            </span>
            <span className="font-mono text-[11px] text-[#8B6A53]">
              {ABOUT.location}
            </span>
          </div>
          <p
            className={`mt-1.5 text-xs leading-relaxed text-[#6E5A4E] transition-all duration-300 ${
              hovered ? "translate-y-0 opacity-100" : "translate-y-0.5 opacity-75"
            }`}
          >
            {ABOUT.portraitCaption}
          </p>
        </figcaption>
      </figure>
    </div>
  );
}
