import { useEffect, useMemo, useRef, useState } from "react";
import { buildLifelineLayout, getLineage } from "./layoutEngine";
import type { BlogPost } from "./types";

interface BlogLifelineHeroProps {
  posts: BlogPost[];
  totalPostCount?: number;
  onOpenPost: (post: BlogPost) => void;
  onBack: () => void;
}

export default function BlogLifelineHero({
  posts,
  totalPostCount,
  onOpenPost,
  onBack,
}: BlogLifelineHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>(
    typeof window !== "undefined" ? window.innerWidth : 1280
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);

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

  const displayCount = totalPostCount ?? posts.length;
  const showVerticalAxis = width >= 1024;

  return (
    <section
      ref={containerRef}
      className="relative w-full select-none border-b border-[#141413]/12"
      style={{ minHeight: layout.height }}
    >
      {/* Top-Left Navigation & Editorial Heading */}
      <header className="relative z-20 px-6 pt-6 sm:px-8 lg:pointer-events-none lg:absolute lg:top-0 lg:left-0 lg:max-w-[340px]">
        <button
          type="button"
          onClick={onBack}
          className="deck-terminal-font pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#141413]/20 bg-[#F7F6F0] px-3.5 py-2 font-mono text-xs font-semibold tracking-wider text-[#141413] shadow-[0_1px_2px_rgba(20,20,19,0.05)] transition hover:border-[#141413]/50 hover:bg-[#141413] hover:text-[#ECEBE4]"
        >
          <span aria-hidden="true">&lt;</span>
          <span>BACK TO DECK</span>
        </button>

        <div className="mt-6">
          <h1 className="deck-terminal-font font-mono text-xl font-bold tracking-tight text-[#141413] sm:text-2xl">
            Blog &amp; Notes
          </h1>
          <p className="mt-1.5 font-mono text-xs leading-relaxed text-[#141413]/65">
            Thoughts on systems, hardware, and software from scratch
          </p>
          <p className="mt-1 font-mono text-[11px] text-[#141413]/50">
            ({displayCount} posts)
          </p>
        </div>
      </header>

      {/* SVG Layer: Central Lifeline, Curved Topic Branches & Vertical Date Axis */}
      <svg
        width={layout.width}
        height={layout.height}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        className="pointer-events-none block w-full overflow-visible"
        aria-hidden="true"
      >
        {/* Central Vertical Lifeline starting at Root Node down to bottom divider */}
        <line
          x1={layout.lifelineX}
          y1={layout.lifelineStartY}
          x2={layout.lifelineX}
          y2={layout.lifelineEndY}
          stroke="#141413"
          strokeOpacity={0.55}
          strokeWidth={1.5}
        />

        {/* Branch Curves */}
        {layout.edges.map((edge) => {
          const isHighlighted = activeEdgeIds.has(edge.id);
          return (
            <path
              key={edge.id}
              d={edge.path}
              fill="none"
              stroke={isHighlighted ? "#D95D2B" : "#141413"}
              strokeOpacity={isHighlighted ? 0.95 : hoveredId ? 0.14 : 0.45}
              strokeWidth={isHighlighted ? 2 : 1.35}
              strokeLinecap="round"
              className="transition-all duration-200"
            />
          );
        })}

        {/* Vertical Timeline Legend Axis (Desktop) */}
        {showVerticalAxis && (
          <g opacity={0.42}>
            <line
              x1={layout.axisLeftX}
              y1={layout.axisTopY}
              x2={layout.axisLeftX}
              y2={layout.axisBottomY}
              stroke="#141413"
              strokeWidth={1}
            />
            {/* Top arrow */}
            <path
              d={`M ${layout.axisLeftX - 3} ${layout.axisTopY + 5} L ${layout.axisLeftX} ${layout.axisTopY} L ${layout.axisLeftX + 3} ${layout.axisTopY + 5}`}
              fill="none"
              stroke="#141413"
              strokeWidth={1}
            />
            {/* Bottom arrow */}
            <path
              d={`M ${layout.axisLeftX - 3} ${layout.axisBottomY - 5} L ${layout.axisLeftX} ${layout.axisBottomY} L ${layout.axisLeftX + 3} ${layout.axisBottomY - 5}`}
              fill="none"
              stroke="#141413"
              strokeWidth={1}
            />
          </g>
        )}
      </svg>

      {/* Rotated Axis Label (Matches target screenshot) */}
      {showVerticalAxis && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute font-mono text-[10px] tracking-wide text-[#141413]/45 whitespace-nowrap"
          style={{
            left: layout.axisLeftX - 10,
            top: (layout.axisTopY + layout.axisBottomY) / 2,
            transform: "translate(-50%, -50%) rotate(-90deg)",
          }}
        >
          Timeline Height = Date Published (Older &uarr; Newer &darr;)
        </div>
      )}

      {/* Year Markers tucked to the left of the central lifeline */}
      {layout.yearMarkers.map((marker) => (
        <div
          key={marker.year}
          aria-hidden="true"
          className="pointer-events-none absolute -translate-y-1/2 font-mono text-[10px] font-medium text-[#141413]/40"
          style={{
            left: layout.lifelineX - 36,
            top: marker.y,
          }}
        >
          {marker.year}
        </div>
      ))}

      {/* Interactive Nodes, Cluster Headers & Cards */}
      {layout.nodes.map((node) => {
        const { post, x, y, labelSide, isRoot, isClusterHeader } = node;
        const isHovered = hoveredId === post.id;
        const isInLineage = activeNodeIds.has(post.id);
        const isDimmed = Boolean(hoveredId && !isInLineage);
        const isLeft = labelSide === "left";

        // Topic Cluster Header Box (e.g. "Systems & Rust", "Microcontrollers & Hardware")
        if (isClusterHeader) {
          return (
            <div
              key={post.id}
              onMouseEnter={() => setHoveredId(post.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200"
              style={{
                left: x,
                top: y,
                opacity: isDimmed ? 0.35 : 1,
                zIndex: isHovered ? 40 : 20,
              }}
            >
              <button
                type="button"
                onClick={() => onOpenPost(post)}
                onFocus={() => setHoveredId(post.id)}
                onBlur={() => setHoveredId(null)}
                className={`deck-terminal-font cursor-pointer whitespace-nowrap rounded-md border px-3.5 py-1.5 font-mono text-xs font-semibold shadow-[0_1px_2px_rgba(20,20,19,0.06)] transition-all duration-200 ${
                  isHovered || isInLineage
                    ? "border-[#D95D2B] bg-[#F7F6F0] text-[#D95D2B]"
                    : "border-[#141413]/55 bg-[#F7F6F0] text-[#141413] hover:border-[#141413]"
                }`}
              >
                {post.title}
              </button>

              {/* Hover Summary Popover */}
              <div
                className={`pointer-events-none absolute top-full left-1/2 z-50 mt-2 w-60 -translate-x-1/2 rounded-xl border border-[#141413]/15 bg-[#F7F6F0]/95 p-3 text-left shadow-lg backdrop-blur-md transition-all duration-150 ${
                  isHovered
                    ? "translate-y-0 opacity-100"
                    : "-translate-y-1 opacity-0"
                }`}
              >
                <p className="font-sans text-xs leading-relaxed text-[#141413]/80">
                  {post.summary}
                </p>
                <div className="mt-2 flex items-center justify-between border-t border-[#141413]/10 pt-1.5 font-mono text-[10px] text-[#141413]/50">
                  <span>{post.date}</span>
                  <span className="font-semibold text-[#D95D2B]">open &rarr;</span>
                </div>
              </div>
            </div>
          );
        }

        return (
          <div
            key={post.id}
            onMouseEnter={() => setHoveredId(post.id)}
            onMouseLeave={() => setHoveredId(null)}
            className="absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200"
            style={{
              left: x,
              top: y,
              opacity: isDimmed ? 0.32 : 1,
              zIndex: isHovered ? 40 : 15,
            }}
          >
            {/* Hollow Node Circle */}
            <button
              type="button"
              onClick={() => onOpenPost(post)}
              onFocus={() => setHoveredId(post.id)}
              onBlur={() => setHoveredId(null)}
              aria-label={`Open ${post.title}`}
              className="group relative flex h-7 w-7 cursor-pointer items-center justify-center rounded-full focus:outline-none"
            >
              <span
                className={`pointer-events-none absolute rounded-full border transition-all duration-200 ${
                  isHovered
                    ? "h-6 w-6 scale-100 border-[#D95D2B]/45 opacity-100"
                    : "h-3 w-3 scale-75 border-[#D95D2B]/0 opacity-0"
                }`}
              />
              <span
                className={`relative block rounded-full border-[1.5px] bg-[#ECEBE4] transition-all duration-200 ${
                  isRoot ? "h-3.5 w-3.5" : "h-2.5 w-2.5"
                } ${
                  isHovered || isInLineage
                    ? "scale-110 border-[#D95D2B]"
                    : "border-[#141413]/75"
                }`}
              />
            </button>

            {/* Attached Label Box */}
            <div
              className={`absolute top-1/2 flex -translate-y-1/2 items-center gap-1.5 ${
                isLeft
                  ? "right-1/2 mr-[10px] flex-row-reverse"
                  : "left-1/2 ml-[10px] flex-row"
              }`}
            >
              <div className="relative flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenPost(post)}
                  className={`deck-terminal-font block cursor-pointer whitespace-nowrap rounded-md border px-2.5 py-1 font-mono transition-all duration-200 ${
                    isLeft ? "text-right" : "text-left"
                  } ${
                    isHovered
                      ? "border-[#D95D2B]/65 bg-[#F7F6F0] shadow-sm"
                      : "border-[#141413]/15 bg-[#F7F6F0]/95 shadow-[0_1px_2px_rgba(20,20,19,0.03)] hover:border-[#141413]/35"
                  }`}
                >
                  {post.compactNode ? (
                    <span
                      className={`block text-[10px] leading-tight ${
                        isHovered ? "text-[#D95D2B]" : "text-[#141413]/65"
                      }`}
                    >
                      {post.date}
                    </span>
                  ) : (
                    <>
                      {(isRoot || node.depth === 0) && (
                        <span className="block text-[9.5px] leading-none text-[#141413]/45">
                          {post.date}
                        </span>
                      )}
                      <span
                        className={`block text-[11.5px] font-medium leading-tight ${
                          isRoot || node.depth === 0 ? "mt-0.5" : ""
                        } ${isHovered ? "text-[#D95D2B]" : "text-[#141413]"}`}
                      >
                        {post.title}
                      </span>
                    </>
                  )}
                </button>

                {/* Root Pill Badge */}
                {isRoot && (
                  <span className="rounded-full border border-[#141413]/15 bg-[#F7F6F0] px-2 py-0.5 font-mono text-[10px] text-[#141413]/55">
                    Root
                  </span>
                )}

                {/* Hover Summary Popover */}
                <div
                  className={`pointer-events-none absolute top-full z-50 mt-2 w-64 rounded-xl border border-[#141413]/15 bg-[#F7F6F0]/95 p-3 text-left shadow-[0_14px_30px_-12px_rgba(20,20,19,0.2)] backdrop-blur-md transition-all duration-150 ${
                    isLeft ? "right-0" : "left-0"
                  } ${
                    isHovered
                      ? "translate-y-0 opacity-100"
                      : "-translate-y-1 opacity-0"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between font-mono text-[10px] text-[#141413]/45">
                    <span>{post.date}</span>
                    {post.readingTime && <span>{post.readingTime}</span>}
                  </div>
                  {post.compactNode && (
                    <p className="mb-1 font-mono text-xs font-semibold text-[#141413]">
                      {post.title}
                    </p>
                  )}
                  <p className="font-sans text-xs leading-relaxed text-[#141413]/80">
                    {post.summary}
                  </p>
                  <div className="mt-2 border-t border-[#141413]/10 pt-1.5 text-right font-mono text-[10px] font-semibold text-[#D95D2B]">
                    open &rarr;
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
