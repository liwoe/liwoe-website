import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type RefObject,
} from "react";

export interface DrawOverlayHandle {
  beginStroke: (clientX: number, clientY: number) => void;
  drawTo: (clientX: number, clientY: number) => void;
  endStroke: () => void;
  beginErase: (clientX: number, clientY: number) => void;
  eraseTo: (clientX: number, clientY: number) => void;
  endErase: () => void;
}

interface DrawOverlayProps {
  containerRef: RefObject<HTMLDivElement | null>;
  eraseRadius?: number;
}

interface Point {
  x: number;
  y: number;
}

const DrawOverlay = forwardRef<DrawOverlayHandle, DrawOverlayProps>(
  function DrawOverlay({ containerRef, eraseRadius = 24 }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const lastInkPointRef = useRef<Point | null>(null);
    const lastMidPointRef = useRef<Point | null>(null);
    const lastErasePointRef = useRef<Point | null>(null);

    // Keep canvas sized to the full scrollable document wrapper without losing ink
    useEffect(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const syncSize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssWidth = Math.max(1, Math.ceil(container.scrollWidth));
        const cssHeight = Math.max(1, Math.ceil(container.scrollHeight));
        const nextPixelW = Math.floor(cssWidth * dpr);
        const nextPixelH = Math.floor(cssHeight * dpr);

        if (canvas.width === nextPixelW && canvas.height === nextPixelH) {
          return;
        }

        // Preserve existing drawing before resizing
        let snapshot: HTMLCanvasElement | null = null;
        if (canvas.width > 0 && canvas.height > 0) {
          snapshot = document.createElement("canvas");
          snapshot.width = canvas.width;
          snapshot.height = canvas.height;
          snapshot.getContext("2d")?.drawImage(canvas, 0, 0);
        }

        canvas.width = nextPixelW;
        canvas.height = nextPixelH;
        canvas.style.width = `${cssWidth}px`;
        canvas.style.height = `${cssHeight}px`;

        if (snapshot) {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.drawImage(snapshot, 0, 0);
        }

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      syncSize();

      const observer = new ResizeObserver(syncSize);
      observer.observe(container);
      window.addEventListener("resize", syncSize);

      return () => {
        observer.disconnect();
        window.removeEventListener("resize", syncSize);
      };
    }, [containerRef]);

    const toCanvasPoint = (clientX: number, clientY: number): Point | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    };

    useImperativeHandle(
      ref,
      () => ({
        beginStroke(clientX: number, clientY: number) {
          const pt = toCanvasPoint(clientX, clientY);
          if (!pt) return;
          lastInkPointRef.current = pt;
          lastMidPointRef.current = pt;
        },

        drawTo(clientX: number, clientY: number) {
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext("2d");
          const pt = toCanvasPoint(clientX, clientY);
          if (!ctx || !pt) return;

          const prev = lastInkPointRef.current ?? pt;
          const prevMid = lastMidPointRef.current ?? prev;
          const mid = {
            x: (prev.x + pt.x) * 0.5,
            y: (prev.y + pt.y) * 0.5,
          };

          ctx.save();
          ctx.globalCompositeOperation = "source-over";
          ctx.strokeStyle = "#1E1714";
          ctx.lineWidth = 2.8;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";

          ctx.beginPath();
          ctx.moveTo(prevMid.x, prevMid.y);
          ctx.quadraticCurveTo(prev.x, prev.y, mid.x, mid.y);
          ctx.stroke();
          ctx.restore();

          lastInkPointRef.current = pt;
          lastMidPointRef.current = mid;
        },

        endStroke() {
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext("2d");
          const last = lastInkPointRef.current;
          const lastMid = lastMidPointRef.current;

          if (ctx && last && lastMid) {
            ctx.save();
            ctx.globalCompositeOperation = "source-over";
            ctx.strokeStyle = "#1E1714";
            ctx.lineWidth = 2.8;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.beginPath();
            ctx.moveTo(lastMid.x, lastMid.y);
            ctx.lineTo(last.x, last.y);
            ctx.stroke();
            ctx.restore();
          }

          lastInkPointRef.current = null;
          lastMidPointRef.current = null;
        },

        beginErase(clientX: number, clientY: number) {
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext("2d");
          const pt = toCanvasPoint(clientX, clientY);
          if (!ctx || !pt) return;

          ctx.save();
          ctx.globalCompositeOperation = "destination-out";
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, eraseRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          lastErasePointRef.current = pt;
        },

        eraseTo(clientX: number, clientY: number) {
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext("2d");
          const pt = toCanvasPoint(clientX, clientY);
          if (!ctx || !pt) return;

          const prev = lastErasePointRef.current ?? pt;

          ctx.save();
          ctx.globalCompositeOperation = "destination-out";
          ctx.lineWidth = eraseRadius * 2;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();
          ctx.restore();

          lastErasePointRef.current = pt;
        },

        endErase() {
          lastErasePointRef.current = null;
        },
      }),
      [eraseRadius]
    );

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-40 block"
      />
    );
  }
);

export default DrawOverlay;
