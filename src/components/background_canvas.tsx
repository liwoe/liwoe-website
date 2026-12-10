import { memo } from "react";

export interface EllipseMetrics {
  width: number;
  height: number;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  focusAngleRad: number;
}

export interface StageBounds {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface BackgroundCanvasProps {
  ellipse: EllipseMetrics;
  stageBounds?: StageBounds;
  /** Optional for backwards compatibility; background intentionally ignores scroll */
  activeRatio?: number;
}

// Warm matte espresso / stone palette matching the kitty setup & cream cards
const PALETTE = {
  base: "#1a1715",
  railMuted: "#2b2520",
  rail: "#3b332c",
  dot: "#4d4239",
  amber: "#d49a6a",
  terracotta: "#e07a47",
} as const;

// Subtle tactile surface grain encoded once (GPU-composited, zero scroll cost)
const NOISE_DATA_URI = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`;

const BG_STYLES = `
@keyframes bg-warm-drift-a {
  0%   { transform: translate3d(-3%, -2%, 0) scale(1); }
  50%  { transform: translate3d(3%, 2.5%, 0) scale(1.06); }
  100% { transform: translate3d(-3%, -2%, 0) scale(1); }
}
@keyframes bg-warm-drift-b {
  0%   { transform: translate3d(2.5%, 3%, 0) scale(1.04); }
  50%  { transform: translate3d(-3.5%, -2%, 0) scale(0.96); }
  100% { transform: translate3d(2.5%, 3%, 0) scale(1.04); }
}
@keyframes bg-orbit-glide {
  from { stroke-dashoffset: 0; }
  to   { stroke-dashoffset: -1000; }
}
@keyframes bg-vernier-creep {
  from { stroke-dashoffset: 0; }
  to   { stroke-dashoffset: 240; }
}
.bg-anim-drift-a { animation: bg-warm-drift-a 38s ease-in-out infinite; }
.bg-anim-drift-b { animation: bg-warm-drift-b 46s ease-in-out infinite; }
.bg-anim-orbit   { animation: bg-orbit-glide 32s linear infinite; }
.bg-anim-vernier { animation: bg-vernier-creep 72s linear infinite; }

@media (prefers-reduced-motion: reduce) {
  .bg-anim-drift-a,
  .bg-anim-drift-b,
  .bg-anim-orbit,
  .bg-anim-vernier {
    animation: none !important;
  }
}
`;

export const BackgroundCanvas = memo(function BackgroundCanvas({
  ellipse,
  stageBounds,
}: BackgroundCanvasProps) {
  const safeW = Math.max(1, ellipse.width);
  const safeH = Math.max(1, ellipse.height);
  const { cx, cy, rx, ry } = ellipse;

  const dotCenterX = stageBounds
    ? stageBounds.left + stageBounds.width * 0.52
    : safeW * 0.65;
  const dotCenterY = stageBounds
    ? stageBounds.top + stageBounds.height * 0.5
    : safeH * 0.5;
  const dotRadius = Math.max(
    stageBounds?.width ?? safeW * 0.6,
    stageBounds?.height ?? safeH,
    360
  ) * 0.78;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ backgroundColor: PALETTE.base }}
    >
      <style>{BG_STYLES}</style>

      {/* 1. Slow autonomous warm tonal drift spanning the full viewport seamlessly */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="bg-anim-drift-a absolute -top-[20%] left-[8%] h-[82vh] w-[76vw] rounded-full opacity-75 will-change-transform"
          style={{
            background:
              "radial-gradient(circle at center, rgba(78, 63, 50, 0.36) 0%, rgba(44, 36, 30, 0.14) 44%, rgba(26, 23, 21, 0) 72%)",
          }}
        />
        <div
          className="bg-anim-drift-b absolute -right-[14%] -bottom-[24%] h-[80vh] w-[68vw] rounded-full opacity-65 will-change-transform"
          style={{
            background:
              "radial-gradient(circle at center, rgba(212, 134, 78, 0.11) 0%, rgba(168, 122, 82, 0.04) 40%, rgba(26, 23, 21, 0) 70%)",
          }}
        />
      </div>

      {/* 2. Continuous background geometry connecting both sides as one surface */}
      <svg
        width={safeW}
        height={safeH}
        viewBox={`0 0 ${safeW} ${safeH}`}
        className="relative block h-full w-full"
        fill="none"
      >
        <defs>
          <pattern
            id="warm-dot-field"
            width="26"
            height="26"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="13" cy="13" r="0.8" fill={PALETTE.dot} fillOpacity="0.55" />
          </pattern>

          <radialGradient
            id="warm-dot-fade"
            cx={dotCenterX}
            cy={dotCenterY}
            r={dotRadius}
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="white" stopOpacity="0.8" />
            <stop offset="52%" stopColor="white" stopOpacity="0.25" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>

          <mask id="warm-dot-mask">
            <rect width={safeW} height={safeH} fill="url(#warm-dot-fade)" />
          </mask>

          {/* Soft vignette fade so orbital lines whisper out smoothly on the left */}
          <linearGradient id="orbit-horizontal-fade" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="white" stopOpacity="0.08" />
            <stop offset="32%" stopColor="white" stopOpacity="0.32" />
            <stop offset="56%" stopColor="white" stopOpacity="0.95" />
            <stop offset="100%" stopColor="white" stopOpacity="0.85" />
          </linearGradient>

          <mask id="orbit-fade-mask">
            <rect width={safeW} height={safeH} fill="url(#orbit-horizontal-fade)" />
          </mask>

          <linearGradient id="orbit-warm-shimmer" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={PALETTE.amber} stopOpacity="0.2" />
            <stop offset="50%" stopColor={PALETTE.terracotta} stopOpacity="0.72" />
            <stop offset="100%" stopColor={PALETTE.amber} stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Quiet dot matrix softly pooled behind the card area */}
        <rect
          width={safeW}
          height={safeH}
          fill="url(#warm-dot-field)"
          mask="url(#warm-dot-mask)"
        />

        {/* Continuous orbital tracks flowing calmly across the whole canvas */}
        {rx > 0 && ry > 0 && (
          <g mask="url(#orbit-fade-mask)">
            {/* Outer slowly creeping dashed ring */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={rx + 66}
              ry={ry + 44}
              stroke={PALETTE.rail}
              strokeWidth="1"
              strokeDasharray="2 12"
              strokeOpacity="0.55"
              className="bg-anim-vernier"
            />

            {/* Inner quiet echo ring */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={Math.max(24, rx - 66)}
              ry={Math.max(24, ry - 44)}
              stroke={PALETTE.railMuted}
              strokeWidth="1"
              strokeOpacity="0.75"
            />

            {/* Primary orbital rail */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              stroke={PALETTE.rail}
              strokeWidth="1"
              strokeOpacity="0.8"
            />

            {/* Autonomous slow warm highlight gliding along the rail */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              pathLength={1000}
              stroke="url(#orbit-warm-shimmer)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray="68 932"
              strokeOpacity="0.7"
              className="bg-anim-orbit"
            />
          </g>
        )}
      </svg>

      {/* 3. Subtle matte paper/anodized grain */}
      <div
        className="absolute inset-0 opacity-[0.03] mix-blend-overlay"
        style={{ backgroundImage: NOISE_DATA_URI }}
      />
    </div>
  );
});

export default BackgroundCanvas;
