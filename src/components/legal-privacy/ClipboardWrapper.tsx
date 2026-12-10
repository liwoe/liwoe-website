import type { ReactNode } from "react";

interface ClipboardWrapperProps {
  children: ReactNode;
  onNavigateSection: (id: string) => void;
}

export default function ClipboardWrapper({
  children,
  onNavigateSection,
}: ClipboardWrapperProps) {
  return (
    <div className="relative pt-7">
      {/* ==================== TOP METAL CLIP MECHANISM ==================== */}
      <div className="pointer-events-none absolute left-1/2 top-0 z-30 flex -translate-x-1/2 flex-col items-center">
        {/* Hanging Eyelet Loop peeking above board */}
        <div className="h-7 w-14 rounded-t-full border-[3.5px] border-b-0 border-[#9B7B54] bg-gradient-to-b from-[#DFC9A8]/35 to-transparent shadow-[inset_0_1px_1px_rgba(255,250,240,0.65)]" />

        {/* Riveted Brushed-Brass Mounting Plate */}
        <div className="relative -mt-1 flex h-9 w-44 items-center justify-between rounded-t-xl border border-[#7B5D3B] bg-gradient-to-b from-[#E3CEAE] via-[#C19F73] to-[#98764D] px-4 shadow-[0_6px_12px_-4px_rgba(24,16,10,0.55),inset_0_1px_1px_rgba(255,249,238,0.75)] sm:w-52">
          {/* Left & Right Brass Rivets */}
          <span className="h-2.5 w-2.5 rounded-full border border-[#5F4529] bg-gradient-to-br from-[#F3E3CA] to-[#8C6B44] shadow-[inset_0_1px_1px_rgba(255,255,255,0.6)]" />
          <span className="h-1.5 w-16 rounded-full bg-[#6E5132]/45 shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]" />
          <span className="h-2.5 w-2.5 rounded-full border border-[#5F4529] bg-gradient-to-br from-[#F3E3CA] to-[#8C6B44] shadow-[inset_0_1px_1px_rgba(255,255,255,0.6)]" />
        </div>

        {/* Spring Hinge Barrel */}
        <div className="h-2.5 w-48 rounded-full border-y border-[#5D4327] bg-gradient-to-b from-[#7B5D3A] via-[#E8D5B8] to-[#6E5130] shadow-sm sm:w-56" />

        {/* Wide Clamping Jaw resting firmly on the top paper sheet */}
        <div className="relative -mt-0.5 flex h-9 w-52 flex-col justify-end overflow-hidden rounded-b-xl border border-t-0 border-[#6F5232] bg-gradient-to-b from-[#DFC9A7] via-[#C3A176] to-[#9E7C52] shadow-[0_14px_20px_-8px_rgba(24,16,10,0.52),inset_0_1px_0_rgba(255,248,236,0.7)] sm:w-60">
          {/* Subtle embossed engraving on clip jaw */}
          <span className="mb-1.5 text-center font-mono text-[8.5px] font-semibold uppercase tracking-[0.26em] text-[#5B4125]/70">
            LIWOE · VIENNA
          </span>
          {/* Dark rubberized grip strip at bottom edge of jaw */}
          <div className="h-1.5 w-full bg-[#241A15]/85" />
        </div>
      </div>

      {/* ==================== WALNUT HARDBOARD BACKING ==================== */}
      <div
        className="relative rounded-[28px] border border-[#5C4333] border-b-[6px] border-b-[#1C130E] p-3.5 pt-10 shadow-[0_34px_70px_-24px_rgba(28,19,14,0.58),0_12px_24px_-12px_rgba(28,19,14,0.35),inset_0_1px_1px_rgba(255,244,230,0.22)] sm:p-5 sm:pt-12 md:p-6 md:pt-14"
        style={{
          backgroundColor: "#3A291F",
          backgroundImage: `
            radial-gradient(circle at 20% 10%, rgba(255, 232, 205, 0.11), transparent 55%),
            repeating-linear-gradient(
              92deg,
              rgba(255, 240, 222, 0.025) 0px,
              rgba(255, 240, 222, 0.025) 2px,
              rgba(18, 11, 7, 0.05) 2px,
              rgba(18, 11, 7, 0.05) 6px
            ),
            linear-gradient(155deg, #4B3629 0%, #38271D 52%, #291C15 100%)
          `,
        }}
      >
        {/* Subtle inset groove running around the clipboard rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-[22px] border border-[#FAF2E6]/[0.07]"
        />

        {/* ==================== STACKED & FANNED PAPER SHEETS ==================== */}
        <div className="relative mx-auto">
          {/* Sheet 4 (Bottom-most warm kraft/manila sheet) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1 bottom-0 top-1 origin-top -rotate-[1.15deg] translate-y-2.5 rounded-[12px] border border-[#2B211C]/18 bg-[#DFD4BF] shadow-[0_10px_22px_-12px_rgba(15,10,7,0.45)]"
          />

          {/* Sheet 3 (Warm archival paper peeking on opposite side) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0.5 bottom-0 top-0.5 origin-top rotate-[0.9deg] translate-y-1.5 rounded-[12px] border border-[#2B211C]/15 bg-[#EBE3D3] shadow-[0_8px_18px_-10px_rgba(15,10,7,0.38)]"
          />

          {/* Sheet 2 (Ivory under-sheet right beneath the active document) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 origin-top -rotate-[0.38deg] translate-y-0.5 rounded-[12px] border border-[#2B211C]/14 bg-[#F5F0E6] shadow-[0_6px_14px_-8px_rgba(15,10,7,0.3)]"
          />

          {/* Subtle clickable index tabs tucked between the sheets on the right edge */}
          <div className="absolute -right-2.5 top-28 z-10 hidden flex-col gap-2 sm:flex">
            <button
              type="button"
              onClick={() => onNavigateSection("impressum")}
              title="Jump to Imprint"
              className="rounded-r-md border border-l-0 border-[#2B211C]/18 bg-[#D46A3E] px-1.5 py-2.5 font-mono text-[9px] font-bold tracking-wider text-[#FAF7F2] shadow-sm transition-transform duration-150 hover:translate-x-1 [writing-mode:vertical-rl]"
            >
              § 25
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection("datenschutz")}
              title="Jump to Privacy Policy"
              className="rounded-r-md border border-l-0 border-[#2B211C]/18 bg-[#E6DAC5] px-1.5 py-2.5 font-mono text-[9px] font-bold tracking-wider text-[#3B2E26] shadow-sm transition-transform duration-150 hover:translate-x-1 hover:bg-[#1E1714] hover:text-[#FAF7F2] [writing-mode:vertical-rl]"
            >
              GDPR
            </button>
          </div>

          {/* Sheet 1 (Top crisp legal sheet — straight for maximum readability) */}
          <div className="relative z-20 rounded-[12px] border border-[#2B211C]/14 bg-[#FCFBF8] px-6 pb-10 pt-14 shadow-[0_14px_30px_-14px_rgba(20,13,9,0.45),inset_0_1px_0_rgba(255,255,255,0.9)] sm:px-10 sm:pb-12 sm:pt-16">
            {/* Soft shadow directly under the metal clip jaw */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 h-6 w-56 -translate-x-1/2 rounded-b-full bg-gradient-to-b from-[#1E1510]/16 to-transparent blur-[2px]"
            />

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
