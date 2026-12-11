import { useEffect, useRef } from "react";
import { PALETTE } from "../../../data/projects";
import type { ProjectCoverProps } from "./types";

interface Boid {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  tone: "terracotta" | "amber" | "muted";
}

const MAX_SPEED = 115;
const MIN_SPEED = 52;
const PERCEPTION = 70;
const SEPARATION_DIST = 26;

function createBoid(width: number, height: number): Boid {
  const angle = Math.random() * Math.PI * 2;
  const speed = MIN_SPEED + Math.random() * (MAX_SPEED - MIN_SPEED);
  const r = Math.random();
  const tone: Boid["tone"] =
    r < 0.25 ? "terracotta" : r < 0.65 ? "amber" : "muted";

  return {
    x: Math.random() * width,
    y: Math.random() * height,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    size: 4.5 + Math.random() * 2.5,
    tone,
  };
}

export default function FlockCover({ isActive }: ProjectCoverProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || 360;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let boids: Boid[] = [];
    const pointer = { x: -9999, y: -9999, active: false };

    const init = () => {
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || 360;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.max(
        40,
        Math.min(85, Math.floor((width * height) / 9200))
      );
      if (boids.length === 0) {
        boids = Array.from({ length: targetCount }, () =>
          createBoid(width, height)
        );
      }
    };

    const drawBoid = (b: Boid) => {
      const angle = Math.atan2(b.vy, b.vx);
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(angle);

      const fill =
        b.tone === "terracotta"
          ? PALETTE.terracotta
          : b.tone === "amber"
          ? PALETTE.amber
          : PALETTE.dot;

      // Subtle motion wake
      ctx.beginPath();
      ctx.moveTo(-b.size * 1.1, 0);
      ctx.lineTo(-b.size * 2.8, 0);
      ctx.strokeStyle =
        b.tone === "terracotta"
          ? "rgba(224, 122, 71, 0.30)"
          : b.tone === "amber"
          ? "rgba(212, 154, 106, 0.22)"
          : "rgba(77, 66, 57, 0.25)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Paper-dart silhouette
      ctx.beginPath();
      ctx.moveTo(b.size * 1.35, 0);
      ctx.lineTo(-b.size * 0.95, b.size * 0.72);
      ctx.lineTo(-b.size * 0.45, 0);
      ctx.lineTo(-b.size * 0.95, -b.size * 0.72);
      ctx.closePath();

      ctx.globalAlpha = b.tone === "muted" ? 0.85 : 0.92;
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.restore();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= 0 &&
        pointer.x <= rect.width &&
        pointer.y >= 0 &&
        pointer.y <= rect.height;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    init();
    const resizeObserver = new ResizeObserver(init);
    resizeObserver.observe(container);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);

    if (prefersReducedMotion || !isActive) {
      ctx.clearRect(0, 0, width, height);
      boids.forEach(drawBoid);
      return () => {
        resizeObserver.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerleave", onPointerLeave);
      };
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < boids.length; i++) {
        const b = boids[i];
        let alignX = 0;
        let alignY = 0;
        let cohX = 0;
        let cohY = 0;
        let sepX = 0;
        let sepY = 0;
        let neighbors = 0;

        for (let j = 0; j < boids.length; j++) {
          if (i === j) continue;
          const other = boids[j];
          const dx = other.x - b.x;
          const dy = other.y - b.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < PERCEPTION * PERCEPTION && distSq > 0.01) {
            neighbors++;
            alignX += other.vx;
            alignY += other.vy;
            cohX += other.x;
            cohY += other.y;

            if (distSq < SEPARATION_DIST * SEPARATION_DIST) {
              const dist = Math.sqrt(distSq);
              sepX -= (dx / dist) * (SEPARATION_DIST - dist);
              sepY -= (dy / dist) * (SEPARATION_DIST - dist);
            }
          }
        }

        if (neighbors > 0) {
          alignX /= neighbors;
          alignY /= neighbors;
          cohX = cohX / neighbors - b.x;
          cohY = cohY / neighbors - b.y;

          b.vx += (alignX - b.vx) * 1.4 * dt;
          b.vy += (alignY - b.vy) * 1.4 * dt;
          b.vx += cohX * 0.9 * dt;
          b.vy += cohY * 0.9 * dt;
          b.vx += sepX * 6.5 * dt;
          b.vy += sepY * 6.5 * dt;
        }

        if (pointer.active) {
          const dx = b.x - pointer.x;
          const dy = b.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          const radius = 125;
          if (distSq < radius * radius && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = ((radius - dist) / radius) * 320;
            b.vx += (dx / dist) * force * dt;
            b.vy += (dy / dist) * force * dt;
          }
        }

        const speed = Math.hypot(b.vx, b.vy) || 1;
        if (speed > MAX_SPEED) {
          b.vx = (b.vx / speed) * MAX_SPEED;
          b.vy = (b.vy / speed) * MAX_SPEED;
        } else if (speed < MIN_SPEED) {
          b.vx = (b.vx / speed) * MIN_SPEED;
          b.vy = (b.vy / speed) * MIN_SPEED;
        }

        b.x += b.vx * dt;
        b.y += b.vy * dt;

        const pad = 16;
        if (b.x < -pad) b.x = width + pad;
        if (b.x > width + pad) b.x = -pad;
        if (b.y < -pad) b.y = height + pad;
        if (b.y > height + pad) b.y = -pad;

        drawBoid(b);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [isActive]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden"
      style={{
        background: `radial-gradient(circle at 22% 24%, ${PALETTE.railMuted} 0%, ${PALETTE.base} 62%)`,
      }}
    >
      {/* Subtle architectural drafting grid using your rail color */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage: `linear-gradient(to right, ${PALETTE.rail} 1px, transparent 1px), linear-gradient(to bottom, ${PALETTE.rail} 1px, transparent 1px)`,
          backgroundSize: "56px 56px",
        }}
      />
      <canvas ref={canvasRef} className="relative z-10 block h-full w-full" />
    </div>
  );
}
