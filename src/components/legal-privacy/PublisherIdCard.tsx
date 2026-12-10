import { useState, type KeyboardEvent, type MouseEvent } from "react";
import { IMPRINT_DATA, LEGAL_META } from "../../data/legal";

function toIcaoMrz(input: string): string {
  return input
    .replace(/ä/gi, "AE")
    .replace(/ö/gi, "OE")
    .replace(/ü/gi, "UE")
    .replace(/ß/g, "SS")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "<")
    .replace(/^<+|<+$/g, "");
}

function padMrz(str: string, length = 30): string {
  return str.slice(0, length).padEnd(length, "<");
}

export default function PublisherIdCard() {
  const [isFlipped, setIsFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  const [copied, setCopied] = useState(false);

  const ownerRaw = IMPRINT_DATA.identity[0]?.value ?? "Bernhard Käfer";
  const nameParts = ownerRaw.trim().split(/\s+/);
  const surname = nameParts.length > 1 ? nameParts[nameParts.length - 1] : ownerRaw;
  const givenNames =
    nameParts.length > 1 ? nameParts.slice(0, -1).join(" ") : "—";

  const locationRow =
    IMPRINT_DATA.identity.find((r) =>
      /location|ort|address|anschrift|wohnort/i.test(r.label)
    ) ?? IMPRINT_DATA.identity[1];

  const emailRow =
    IMPRINT_DATA.identity.find((r) => r.href?.startsWith("mailto:")) ?? {
      label: "Email",
      value: LEGAL_META.email,
      href: `mailto:${LEGAL_META.email}`,
    };

  // Authentic ICAO TD1 (3 x 30 chars) MRZ for back of ID-1 card
  const mrzLine1 = padMrz("IDAUTLW202607254<<<<<<<<<<<<<<");
  const mrzLine2 = padMrz("9607258<3607254AUT<<<<<<<<<<<2");
  const mrzLine3 = padMrz(
    `${toIcaoMrz(surname)}<<${toIcaoMrz(givenNames)}`
  );

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    setTilt({
      rotateX: (0.5 - y) * 11,
      rotateY: (x - 0.5) * 13,
      glareX: x * 100,
      glareY: y * 100,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  };

  const handleToggleFlip = () => {
    setIsFlipped((prev) => !prev);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleToggleFlip();
    }
  };

  const handleCopyEmail = async (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(emailRow.value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback: mailto link remains directly clickable
    }
  };

  return (
    <div className="mx-auto w-full max-w-[490px]">
      {/* 3D Tilt Stage */}
      <div
        role="button"
        tabIndex={0}
        aria-pressed={isFlipped}
        aria-label={
          isFlipped
            ? "Flip publisher ID card back to the front"
            : "Flip publisher ID card to view the back"
        }
        onClick={handleToggleFlip}
        onKeyDown={handleKeyDown}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="group relative cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-[#D46A3E] focus-visible:ring-offset-4 focus-visible:ring-offset-[#EAE2D3] rounded-[18px]"
        style={{ perspective: "1400px" }}
      >
        {/* Outer wrapper handles smooth hover tilt */}
        <div
          className="transition-transform duration-200 ease-out"
          style={{
            transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          {/* Inner wrapper handles 180deg click flip — exact ISO/IEC 7810 ID-1 ratio (85.6 x 53.98 mm) */}
          <div
            className="relative w-full transition-transform duration-700 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]"
            style={{
              aspectRatio: "85.6 / 53.98",
              transformStyle: "preserve-3d",
              transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
            }}
          >
            {/* ==================== FRONT OF ID CARD ==================== */}
            <div
              className="absolute inset-0 overflow-hidden rounded-[18px] border border-[#2B211C]/20 bg-gradient-to-br from-[#FBF8F1] via-[#F4EEE2] to-[#E9DFCE] p-4 text-[#1E1714] shadow-[0_24px_48px_-22px_rgba(33,24,18,0.42),0_4px_12px_-4px_rgba(33,24,18,0.14),inset_0_1px_0_rgba(255,255,255,0.85)] sm:p-5"
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
              }}
            >
              {/* Security Guilloché Pattern (Authentic EU Personalausweis background waves) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 490 310"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.42]"
              >
                <defs>
                  <linearGradient id="id-wave-warm" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#D46A3E" stopOpacity="0.22" />
                    <stop offset="50%" stopColor="#6D7D74" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#D46A3E" stopOpacity="0.18" />
                  </linearGradient>
                </defs>
                {Array.from({ length: 9 }).map((_, idx) => (
                  <path
                    key={idx}
                    d={`M -20 ${58 + idx * 24} Q 120 ${28 + idx * 24}, 245 ${62 + idx * 24} T 510 ${54 + idx * 24}`}
                    fill="none"
                    stroke="url(#id-wave-warm)"
                    strokeWidth="0.9"
                  />
                ))}
                {/* Faint Austrian eagle-inspired geometric crest watermark on right */}
                <circle
                  cx="395"
                  cy="170"
                  r="72"
                  fill="none"
                  stroke="#B85D38"
                  strokeOpacity="0.14"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
                <circle
                  cx="395"
                  cy="170"
                  r="52"
                  fill="none"
                  stroke="#2B211C"
                  strokeOpacity="0.09"
                  strokeWidth="0.8"
                />
              </svg>

              {/* Soft polycarbonate sheen following cursor */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-70"
                style={{
                  background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.68) 0%, rgba(212,106,62,0.08) 34%, transparent 65%)`,
                }}
              />

              <div className="relative z-10 flex h-full flex-col justify-between">
                {/* Official EU / AT Header Bar */}
                <div className="flex items-center justify-between gap-2 border-b border-[#2B211C]/15 pb-2">
                  <div className="flex items-center gap-2.5">
                    {/* EU / AT Country Flag Badge */}
                    <div className="relative flex h-7 w-10 shrink-0 items-center justify-center rounded-[4px] bg-[#243452] shadow-inner">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 40 28"
                        className="absolute inset-0 h-full w-full"
                      >
                        {Array.from({ length: 12 }).map((_, i) => {
                          const angle = (i * Math.PI * 2) / 12 - Math.PI / 2;
                          const cx = 20 + Math.cos(angle) * 10.5;
                          const cy = 14 + Math.sin(angle) * 10.5;
                          return (
                            <circle
                              key={i}
                              cx={cx}
                              cy={cy}
                              r="0.85"
                              fill="#F0C75E"
                            />
                          );
                        })}
                      </svg>
                      <span className="relative font-mono text-[10px] font-bold tracking-wider text-white">
                        AT
                      </span>
                    </div>

                    <div className="leading-tight">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#1E1714] sm:text-[11px]">
                        Personalausweis · Media Owner
                      </p>
                      <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#7A5542] sm:text-[9px]">
                        Republik Österreich · § 25 MedienG
                      </p>
                    </div>
                  </div>

                  {/* Subtle Austrian red-white-red vertical bar */}
                  <div className="flex items-center gap-2">
                    <span className="hidden font-mono text-[9px] font-semibold tracking-wider text-[#6B5447] sm:inline">
                      NO. LW-2026
                    </span>
                    <div
                      aria-hidden="true"
                      className="flex h-6 w-1.5 flex-col overflow-hidden rounded-full opacity-80"
                    >
                      <span className="flex-1 bg-[#B93B2F]" />
                      <span className="flex-1 bg-[#FAF7F2]" />
                      <span className="flex-1 bg-[#B93B2F]" />
                    </div>
                  </div>
                </div>

                {/* Middle Body: Official Photo + Identity Fields */}
                <div className="mt-2.5 grid flex-1 grid-cols-12 items-center gap-3 sm:mt-3 sm:gap-4">
                  {/* Left: Passport-ratio Photo (/profile.jpg) + Signature */}
                  <div className="col-span-4 flex flex-col items-center">
                    <div className="relative w-full max-w-[116px]">
                      <div className="overflow-hidden rounded-[8px] border border-[#2B211C]/25 bg-[#DED6C8] shadow-inner aspect-[35/43]">
                        <img
                          src="/profile.jpg"
                          alt="Media owner portrait"
                          className="h-full w-full object-cover contrast-[1.04] saturate-[0.92]"
                          draggable={false}
                        />
                      </div>

                      {/* Embossed overlapping security stamp on photo corner */}
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 44 44"
                        className="pointer-events-none absolute -bottom-2.5 -right-2.5 h-10 w-10 text-[#B85D38]/75 drop-shadow-sm"
                      >
                        <circle
                          cx="22"
                          cy="22"
                          r="18"
                          fill="rgba(250,247,242,0.45)"
                          stroke="currentColor"
                          strokeWidth="1.2"
                          strokeDasharray="2 2"
                        />
                        <circle
                          cx="22"
                          cy="22"
                          r="13"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="0.9"
                        />
                        <text
                          x="22"
                          y="25"
                          textAnchor="middle"
                          fontSize="11"
                          fontFamily="Georgia, serif"
                          fill="currentColor"
                        >
                          §
                        </text>
                      </svg>
                    </div>

                    {/* Handwritten Signature SVG */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 110 24"
                      className="mt-2 h-4 w-24 text-[#1E1714]/75 sm:h-5"
                      fill="none"
                    >
                      <path
                        d="M6 17 C12 5, 19 4, 17 15 C16 19, 24 12, 29 14 C33 15, 36 10, 41 14 C46 18, 53 7, 56 14 C59 18, 67 11, 74 13 C82 15, 92 11, 102 12"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  {/* Right: Real ID Data Grid */}
                  <div className="col-span-8 flex flex-col justify-between gap-1.5 sm:gap-2">
                    <div>
                      <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#7A6457]">
                        Familienname / Surname
                      </p>
                      <p className="text-sm font-bold uppercase tracking-wide text-[#1A1411] sm:text-[15px]">
                        {surname}
                      </p>
                    </div>

                    <div>
                      <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#7A6457]">
                        Vornamen / Given Names
                      </p>
                      <p className="text-xs font-bold uppercase tracking-wide text-[#2A201B] sm:text-[13px]">
                        {givenNames}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#7A6457]">
                          Geburtsdatum / DOB *
                        </p>
                        <p className="font-mono text-[11px] font-semibold text-[#1E1714] sm:text-xs">
                          25.07.1996
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#7A6457]">
                          Staatsang. / Nat.
                        </p>
                        <p className="font-mono text-[11px] font-semibold text-[#1E1714] sm:text-xs">
                          AUT
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-2">
                      <div>
                        <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#7A6457]">
                          Wohnort / Location
                        </p>
                        <p className="truncate text-[11px] font-semibold text-[#2A201B] sm:text-xs">
                          {locationRow?.value ?? "Vienna, Austria"}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#7A6457]">
                          Kontakt / Email
                        </p>
                        <a
                          href={emailRow.href}
                          onClick={(e) => e.stopPropagation()}
                          className="block truncate font-mono text-[10.5px] font-semibold text-[#A44A26] underline decoration-[#A44A26]/35 underline-offset-2 hover:text-[#1E1714] sm:text-[11px]"
                        >
                          {emailRow.value}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Subtle Bottom Footer Hint */}
                <div className="mt-1.5 flex items-center justify-between border-t border-[#2B211C]/10 pt-1.5 font-mono text-[8.5px] text-[#7A6457]">
                  <span>PRIVATE · NON-COMMERCIAL</span>
                  <span className="font-semibold text-[#A44A26] transition-transform duration-200 group-hover:translate-x-0.5">
                    Click card to flip ↻
                  </span>
                </div>
              </div>
            </div>

            {/* ==================== BACK OF ID CARD ==================== */}
            <div
              className="absolute inset-0 overflow-hidden rounded-[18px] border border-[#2B211C]/22 bg-gradient-to-br from-[#F4EEE2] via-[#ECE4D4] to-[#E2D6C2] p-4 text-[#1E1714] shadow-[0_24px_48px_-22px_rgba(33,24,18,0.42),0_4px_12px_-4px_rgba(33,24,18,0.14),inset_0_1px_0_rgba(255,255,255,0.75)] sm:p-5"
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
              }}
            >
              {/* Subtle guilloché security waves on back */}
              <svg
                aria-hidden="true"
                viewBox="0 0 490 310"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.3]"
              >
                {Array.from({ length: 7 }).map((_, idx) => (
                  <path
                    key={idx}
                    d={`M -10 ${40 + idx * 28} Q 160 ${70 + idx * 28}, 300 ${32 + idx * 28} T 510 ${52 + idx * 28}`}
                    fill="none"
                    stroke="#7D6B5E"
                    strokeOpacity="0.28"
                    strokeWidth="0.85"
                  />
                ))}
              </svg>

              <div className="relative z-10 flex h-full flex-col justify-between">
                {/* Top Strip: Ghost Photo + Issuing Details */}
                <div className="grid grid-cols-12 items-start gap-3 sm:gap-4">
                  {/* Official Back Details */}
                  <div className="col-span-8 space-y-2">
                    <div className="flex items-center justify-between border-b border-[#2B211C]/12 pb-1.5">
                      <span className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#7A5542]">
                        Publisher Registry · Reverse
                      </span>
                      <span className="font-mono text-[8.5px] text-[#6B5447]">
                        {LEGAL_META.lastUpdated}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="font-mono text-[8px] uppercase tracking-wider text-[#7A6457]">
                          Behörde / Authority
                        </p>
                        <p className="text-[11px] font-semibold text-[#1E1714]">
                          Personal Desk, Vienna
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[8px] uppercase tracking-wider text-[#7A6457]">
                          Zweck / Scope
                        </p>
                        <p className="text-[11px] font-semibold text-[#1E1714]">
                          Private Portfolio &amp; Blog
                        </p>
                      </div>
                    </div>

                    {/* Interactive Actions (stopPropagation so they don't flip the card) */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="rounded-md border border-[#2B211C]/20 bg-[#FAF8F3] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#1E1714] transition-colors hover:bg-[#1E1714] hover:text-[#FAF8F3]"
                      >
                        {copied ? "Email copied ✓" : "Copy Email"}
                      </button>

                      {IMPRINT_DATA.profiles.map((profile) => (
                        <a
                          key={profile.url}
                          href={profile.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="rounded-md border border-[#D46A3E]/35 bg-[#D46A3E]/12 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#9A4220] transition-colors hover:bg-[#D46A3E] hover:text-[#FAF7F2]"
                        >
                          {profile.label} ↗
                        </a>
                      ))}
                    </div>
                  </div>

                  {/* Ghost Photo Security Window (classic Austrian ID back detail) */}
                  <div className="col-span-4 flex flex-col items-end justify-between">
                    <div className="w-[74px] overflow-hidden rounded-[8px] border border-[#2B211C]/18 bg-[#FAF8F3]/60 p-1 shadow-inner sm:w-[82px]">
                      <div className="overflow-hidden rounded-[5px] aspect-[35/43]">
                        <img
                          src="/profile.jpg"
                          alt=""
                          aria-hidden="true"
                          className="h-full w-full object-cover opacity-55 grayscale contrast-125"
                          draggable={false}
                        />
                      </div>
                      <p className="mt-1 text-center font-mono text-[7px] uppercase tracking-widest text-[#7A6457]">
                        25.07.96
                      </p>
                    </div>
                  </div>
                </div>

                {/* Real 3-Line TD1 Machine-Readable Zone (MRZ) */}
                <div className="mt-2 rounded-[10px] border border-[#2B211C]/12 bg-[#FAF8F3]/85 px-3 py-2 font-mono text-[10px] leading-[1.45] tracking-[0.13em] text-[#2B211C] sm:text-[11px]">
                  <p className="overflow-hidden text-ellipsis whitespace-nowrap">
                    {mrzLine1}
                  </p>
                  <p className="overflow-hidden text-ellipsis whitespace-nowrap">
                    {mrzLine2}
                  </p>
                  <p className="overflow-hidden text-ellipsis whitespace-nowrap">
                    {mrzLine3}
                  </p>
                </div>

                <div className="mt-1 flex items-center justify-between font-mono text-[8.5px] text-[#7A6457]">
                  <span>ISO/IEC 7810 ID-1 · PERSONAL DISCLOSURE</span>
                  <span className="font-semibold text-[#A44A26]">
                    Flip to front ↻
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Required Fictional Birthday Disclaimer directly under the ID card */}
      <p className="mt-3 text-center font-mono text-[11px] leading-relaxed text-[#6B5A4E]">
        * Date of birth (25.07.1996) is invented for fun — all statutory media
        owner details are genuine. Click the ID card to view the back.
      </p>
    </div>
  );
}
