import { useEffect, useRef } from "react";

type IconKind = "section" | "scales" | "gavel" | "seal" | "nib" | "scroll";

interface FallingIcon {
  x: number;
  y: number;
  size: number;
  speedY: number;
  driftPhase: number;
  driftSpeed: number;
  driftAmp: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  kind: IconKind;
  warmTint: boolean;
}

const ICON_KINDS: IconKind[] = [
  "section",
  "scales",
  "gavel",
  "seal",
  "nib",
  "scroll",
];

function createIcon(width: number, height: number, randomY: boolean): FallingIcon {
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -40 - Math.random() * 80,
    size: 15 + Math.random() * 14,
    speedY: 14 + Math.random() * 20, // gentle rain (px/sec)
    driftPhase: Math.random() * Math.PI * 2,
    driftSpeed: 0.45 + Math.random() * 0.65,
    driftAmp: 8 + Math.random() * 14,
    rotation: (Math.random() - 0.5) * 0.8,
    rotationSpeed: (Math.random() - 0.5) * 0.35,
    opacity: 0.08 + Math.random() * 0.09,
    kind: ICON_KINDS[Math.floor(Math.random() * ICON_KINDS.length)],
    warmTint: Math.random() < 0.32,
  };
}

function drawLegalIcon(
  ctx: CanvasRenderingContext2D,
  icon: FallingIcon,
  drawX: number,
  drawY: number
) {
  ctx.save();
  ctx.translate(drawX, drawY);
  ctx.rotate(icon.rotation);

  const color = icon.warmTint
    ? `rgba(184, 86, 46, ${icon.opacity * 1.15})`
    : `rgba(42, 33, 28, ${icon.opacity})`;

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.25;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const s = icon.size;

  switch (icon.kind) {
    case "section": {
      ctx.font = `500 ${Math.round(s * 1.25)}px Georgia, "Times New Roman", serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("§", 0, 1);
      break;
    }

    case "scales": {
      const r = s * 0.55;
      // Pillar & base
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.85);
      ctx.lineTo(0, r * 0.85);
      ctx.moveTo(-r * 0.45, r * 0.85);
      ctx.lineTo(r * 0.45, r * 0.85);
      // Crossbar
      ctx.moveTo(-r * 0.85, -r * 0.45);
      ctx.lineTo(r * 0.85, -r * 0.45);
      // Left pan strings & dish
      ctx.moveTo(-r * 0.85, -r * 0.45);
      ctx.lineTo(-r * 1.05, r * 0.15);
      ctx.moveTo(-r * 0.85, -r * 0.45);
      ctx.lineTo(-r * 0.65, r * 0.15);
      ctx.moveTo(-r * 1.1, r * 0.15);
      ctx.quadraticCurveTo(-r * 0.85, r * 0.45, -r * 0.6, r * 0.15);
      // Right pan strings & dish
      ctx.moveTo(r * 0.85, -r * 0.45);
      ctx.lineTo(r * 0.65, r * 0.15);
      ctx.moveTo(r * 0.85, -r * 0.45);
      ctx.lineTo(r * 1.05, r * 0.15);
      ctx.moveTo(r * 0.6, r * 0.15);
      ctx.quadraticCurveTo(r * 0.85, r * 0.45, r * 1.1, r * 0.15);
      ctx.stroke();
      break;
    }

    case "gavel": {
      const r = s * 0.52;
      ctx.rotate(-0.45);
      // Mallet head
      ctx.strokeRect(-r * 0.75, -r * 0.75, r * 1.1, r * 0.5);
      // Handle
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, -r * 0.25);
      ctx.lineTo(-r * 0.2, r * 0.95);
      ctx.stroke();
      break;
    }

    case "seal": {
      const r = s * 0.46;
      // Scalloped wax seal
      ctx.beginPath();
      const teeth = 12;
      for (let i = 0; i <= teeth * 2; i++) {
        const angle = (i * Math.PI) / teeth;
        const rad = i % 2 === 0 ? r : r * 0.82;
        const px = Math.cos(angle) * rad;
        const py = Math.sin(angle) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      // Ribbons
      ctx.beginPath();
      ctx.moveTo(-r * 0.3, r * 0.8);
      ctx.lineTo(-r * 0.45, r * 1.45);
      ctx.moveTo(r * 0.3, r * 0.8);
      ctx.lineTo(r * 0.45, r * 1.45);
      ctx.stroke();
      break;
    }

    case "nib": {
      const r = s * 0.55;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.55, r * 0.2);
      ctx.lineTo(r * 0.3, r * 0.9);
      ctx.lineTo(-r * 0.3, r * 0.9);
      ctx.lineTo(-r * 0.55, r * 0.2);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(0, r * 0.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.22, r * 0.12, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case "scroll": {
      const w = s * 0.72;
      const h = s * 0.92;
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, -h * 0.5);
      ctx.lineTo(w * 0.2, -h * 0.5);
      ctx.lineTo(w * 0.5, -h * 0.2);
      ctx.lineTo(w * 0.5, h * 0.5);
      ctx.lineTo(-w * 0.5, h * 0.5);
      ctx.closePath();
      ctx.stroke();
      // Text lines inside document
      ctx.beginPath();
      ctx.moveTo(-w * 0.26, -h * 0.05);
      ctx.lineTo(w * 0.26, -h * 0.05);
      ctx.moveTo(-w * 0.26, h * 0.18);
      ctx.lineTo(w * 0.16, h * 0.18);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

export default function LegalBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let icons: FallingIcon[] = [];
    const pointer = { x: -9999, y: -9999 };

    const initCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(24, Math.min(54, Math.floor((width * height) / 28000)));
      icons = Array.from({ length: count }, () => createIcon(width, height, true));
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };

    const handlePointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    initCanvas();
    window.addEventListener("resize", initCanvas);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);

    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, width, height);
      for (const icon of icons) {
        drawLegalIcon(ctx, icon, icon.x, icon.y);
      }
      return () => {
        window.removeEventListener("resize", initCanvas);
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerleave", handlePointerLeave);
      };
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < icons.length; i++) {
        const icon = icons[i];
        icon.y += icon.speedY * dt;
        icon.driftPhase += icon.driftSpeed * dt;
        icon.rotation += icon.rotationSpeed * dt;

        let drawX = icon.x + Math.sin(icon.driftPhase) * icon.driftAmp;
        const drawY = icon.y;

        // Gentle wind push away from cursor
        const dx = drawX - pointer.x;
        const dy = drawY - pointer.y;
        const distSq = dx * dx + dy * dy;
        const radius = 140;
        if (distSq < radius * radius && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const push = ((radius - dist) / radius) * 26;
          drawX += (dx / dist) * push;
        }

        drawLegalIcon(ctx, icon, drawX, drawY);

        if (icon.y > height + 50) {
          icons[i] = createIcon(width, height, false);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", initCanvas);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 22% 14%, #F3EDE2 0%, #EAE2D3 52%, #DFD5C3 100%)",
      }}
    >
      {/* Subtle legal-pad / archival ledger drafting lines */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(to bottom, rgba(43, 33, 28, 0.045) 1px, transparent 1px)",
          backgroundSize: "100% 34px",
        }}
      />

      {/* Soft warm terracotta corner glow to tie into the rest of the site */}
      <div
        className="absolute -right-24 -top-24 h-[460px] w-[460px] rounded-full opacity-35 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(212, 106, 62, 0.24) 0%, transparent 70%)",
        }}
      />

      {/* Raining legal icons canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />

      {/* Delicate edge vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, transparent 55%, rgba(43, 33, 28, 0.08) 100%)",
        }}
      />
    </div>
  );
}
