import type { CSSProperties, ReactNode } from "react";

interface BlogBackgroundProps {
  children: ReactNode;
  showCenterAxis?: boolean;
  style?: CSSProperties;
}

export default function BlogBackground({
  children,
  showCenterAxis = false,
  style,
}: BlogBackgroundProps) {
  return (
    <div
      style={style}
      className="relative min-h-[100dvh] w-full overflow-x-clip bg-[#ECEBE4] text-[#141413] selection:bg-[#D95D2B] selection:text-[#ECEBE4]"
    >
      {/* Subtle architectural dot-grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.45]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(20, 20, 19, 0.14) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Warm ambient top glow & soft edge vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at 50% 0%, rgba(217, 93, 43, 0.06) 0%, transparent 55%), radial-gradient(circle at 50% 50%, transparent 60%, rgba(20, 20, 19, 0.04) 100%)",
        }}
      />

      {/* Optional subtle full-viewport center hairline guide */}
      {showCenterAxis && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-y-0 left-1/2 z-0 w-px -translate-x-1/2 bg-[#141413]/[0.06]"
        />
      )}

      {/* Content layer */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
