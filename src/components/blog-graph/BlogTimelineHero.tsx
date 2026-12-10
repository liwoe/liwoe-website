import { useEffect, useMemo, useRef, useState } from "react";
import { buildLifelineLayout, getLineage } from "./layoutEngine";
import type { BlogPost, PositionedNode } from "./types";

interface BlogLifelineHeroProps {
  posts: BlogPost[];
  onOpenPost: (post: BlogPost) => void;
}

export default function BlogLifelineHero({
  posts,
  onOpenPost,
}: BlogLifelineHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>(960);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Measure container width dynamically so horizontal branch spacing adapts to screen width
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => setWidth(el.clientWidth);
    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const layout = useMemo(
    () => buildLifelineLayout(posts, width),
    [posts, width]
  );

  const { nodeIds: activeNodeIds, edgeIds: activeEdgeIds } = useMemo(
    () => getLineage(hoveredId, layout.edges),
    [hoveredId, layout.edges]
  );

  const hoveredNode: PositionedNode | null = useMemo(
    () => layout.nodes.find((n) => n.post.id === hoveredId) ?? null,
    [layout.nodes, hoveredId]
  );

  return (
    <section
      ref={containerRef}
      className="relative w-full select-none"
      style={{ minHeight: layout.height }}
    >
      {/* SVG Layer: Main Lifeline + Branch Curves */}
      <svg
        width={layout.width}
        height={layout.height}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        className="pointer-events-none block w-full overflow-visible"
        aria-hidden="true"
      >
        {/* Main vertical lifeline starting from the very top (y = 0) */}
        <line
          x1={layout.lifelineX}
          y1={0}
          x2={layout.lifelineX}
          y2={layout.height - 24}
          stroke="#141413"
          strokeOpacity={0.22}
          strokeWidth={2}
        />

        {/* Subtle end-cap arrow/dot at bottom of lifeline */}
        <circle
          cx={layout.lifelineX}
          cy={layout.height - 24}
          r={3}
          fill="#141413"
          fillOpacity={0.25}
        />

        {/* Branch curves (only for posts with parentId) */}
        {layout.edges.map((edge) => {
          const isHighlighted = activeEdgeIds.has(edge.id);
          return (
            <path
              key={edge.id}
              d={edge.path}
              fill="none"
              stroke={isHighlighted ? "#D95D2B" : "#141413"}
              strokeOpacity={
                isHighlighted ? 0.95 : hoveredId ? 0.12 : 0.25
              }
              strokeWidth={isHighlighted ? 2.5 : 1.75}
              strokeLinecap="round"
              className="transition-all duration-200"
            />
          );
        })}
      </svg>

      {/* Subtle Lifeline Label near the top */}
      <div
        className="pointer-events-none absolute top-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#141413]/40"
        style={{ left: layout.lifelineX + 14 }}
      >
        Lifeline
      </div>

      {/* Interactive HTML Node Layer */}
      {layout.nodes.map((node) => {
        const { post, x, y, depth } = node;
        const isHovered = hoveredId === post.id;
        const isInLineage = activeNodeIds.has(post.id);
        const isDimmed = Boolean(hoveredId && !isInLineage);
        const isLifelineNode = depth === 0;

        return (
          <div
            key={post.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200"
            style={{
              left: x,
              top: y,
              opacity: isDimmed ? 0.3 : 1,
              zIndex: isHovered ? 30 : 10,
            }}
          >
            <button
              type="button"
              onClick={() => onOpenPost(post)}
              onMouseEnter={() => setHoveredId(post.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(post.id)}
              onBlur={() => setHoveredId(null)}
              aria-label={`Open blog: ${post.title}`}
              className="group relative flex items-center justify-center rounded-full p-2 focus:outline-none"
            >
              {/* Soft outer halo on hover */}
              <span
                className={`absolute rounded-full transition-all duration-200 ${
                  isHovered
                    ? "h-10 w-10 bg-[#D95D2B]/15 scale-100"
                    : "h-6 w-6 bg-transparent scale-75"
                }`}
              />

              {/* Core node circle */}
              <span
                className={`relative block rounded-full border-2 transition-all duration-200 ${
                  isLifelineNode ? "h-4 w-4" : "h-3.5 w-3.5"
                } ${
                  isHovered
                    ? "scale-125 border-[#D95D2B] bg-[#D95D2B] shadow-md"
                    : isInLineage
                      ? "border-[#D95D2B] bg-[#ECEBE4]"
                      : isLifelineNode
                        ? "border-[#141413] bg-[#ECEBE4] group-hover:border-[#D95D2B]"
                        : "border-[#141413]/70 bg-[#ECEBE4] group-hover:border-[#D95D2B]"
                }`}
              />
            </button>

            {/* Compact inline label next to each node */}
            <button
              type="button"
              onClick={() => onOpenPost(post)}
              onMouseEnter={() => setHoveredId(post.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="absolute top-1/2 left-7 -translate-y-1/2 whitespace-nowrap text-left"
            >
              <span className="block font-mono text-[10px] text-[#141413]/45">
                {post.date}
              </span>
              <span
                className={`block text-sm font-semibold tracking-tight transition-colors ${
                  isHovered ? "text-[#D95D2B]" : "text-[#141413]"
                }`}
              >
                {post.title}
              </span>
            </button>
          </div>
        );
      })}

      {/* Floating Hover Summary Card */}
      {hoveredNode && (
        <div
          className="pointer-events-none absolute z-40 w-72 rounded-2xl border border-[#141413]/15 bg-[#F5F4EE]/95 p-4 shadow-xl backdrop-blur-sm transition-all duration-150"
          style={{
            // Keep tooltip inside the viewport horizontally
            left: Math.min(
              Math.max(16, hoveredNode.x + 24),
              Math.max(16, layout.width - 304)
            ),
            top: hoveredNode.y + 26,
          }}
        >
          <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#141413]/50">
            <span>
              {hoveredNode.depth === 0
                ? "Lifeline"
                : `Branch · Depth ${hoveredNode.depth}`}
            </span>
            <span className="text-[#D95D2B]">{hoveredNode.post.date}</span>
          </div>

          <p className="text-sm font-bold leading-snug text-[#141413]">
            {hoveredNode.post.title}
          </p>

          <p className="mt-1.5 text-xs leading-relaxed text-[#141413]/75">
            {hoveredNode.post.summary}
          </p>

          {hoveredNode.post.tags && hoveredNode.post.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {hoveredNode.post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded bg-[#141413]/8 px-1.5 py-0.5 font-mono text-[10px] text-[#141413]/65"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="mt-3 font-mono text-[10px] font-semibold text-[#D95D2B]">
            CLICK NODE TO READ →
          </div>
        </div>
      )}
    </section>
  );
}
