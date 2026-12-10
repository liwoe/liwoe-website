import { useMemo, useState } from "react";
import type { BlogPost, ThumbnailVariant } from "./types";

interface BlogDirectoryProps {
  posts: BlogPost[];
  onOpenPost: (post: BlogPost) => void;
}

type ViewMode = "grid" | "list";

function inferThumbnail(post: BlogPost): ThumbnailVariant {
  if (post.thumbnail) return post.thumbnail;
  const hay = `${post.title} ${post.category ?? ""} ${(post.tags ?? []).join(" ")}`.toLowerCase();
  if (hay.includes("compiler") || hay.includes("parser")) return "compiler";
  if (hay.includes("rtos") || hay.includes("esp32") || hay.includes("pcb") || hay.includes("hardware") || hay.includes("microcontroller")) {
    return "microcontroller";
  }
  if (hay.includes("server") || hay.includes("self-host") || hay.includes("devops") || hay.includes("matrix")) {
    return "server";
  }
  if (hay.includes("tree") || hay.includes("graph") || hay.includes("frontend") || hay.includes("visual")) {
    return "tree";
  }
  if (hay.includes("debug") || hay.includes("gnarly") || hay.includes("trace")) return "debug";
  return "code";
}

function SchematicThumbnail({ variant }: { variant: ThumbnailVariant }) {
  const stroke = "#141413";
  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[#141413]/12 bg-[#ECEBE4]/65 p-1.5">
      {variant === "debug" && (
        <svg viewBox="0 0 48 48" className="h-full w-full" fill="none" stroke={stroke} strokeOpacity="0.65" strokeWidth="1.4">
          <rect x="6" y="8" width="36" height="28" rx="3" />
          <line x1="6" y1="15" x2="42" y2="15" />
          <circle cx="11" cy="11.5" r="1" fill={stroke} />
          <circle cx="15" cy="11.5" r="1" fill={stroke} />
          <path d="M12 22h12M12 27h20M12 31h9" strokeLinecap="round" />
          <path d="M33 21l3 3-3 3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {variant === "compiler" && (
        <svg viewBox="0 0 48 48" className="h-full w-full" fill="none" stroke={stroke} strokeOpacity="0.65" strokeWidth="1.4">
          <rect x="8" y="8" width="32" height="10" rx="2" />
          <rect x="12" y="24" width="24" height="8" rx="2" />
          <rect x="8" y="36" width="12" height="6" rx="1.5" />
          <rect x="28" y="36" width="12" height="6" rx="1.5" />
          <line x1="24" y1="18" x2="24" y2="24" />
          <path d="M18 32v4M30 32v4" />
        </svg>
      )}
      {variant === "microcontroller" && (
        <svg viewBox="0 0 48 48" className="h-full w-full" fill="none" stroke={stroke} strokeOpacity="0.65" strokeWidth="1.4">
          <path d="M15 24l11-9 10 8-11 9-10-8z" />
          <path d="M15 24v6l10 8 11-9v-6" />
          <path d="M10 22l4 2M13 28l3 2M34 19l4-2M36 25l4-2" strokeLinecap="round" />
        </svg>
      )}
      {variant === "server" && (
        <svg viewBox="0 0 48 48" className="h-full w-full" fill="none" stroke={stroke} strokeOpacity="0.65" strokeWidth="1.4">
          <path d="M17 18a6 6 0 0 1 11.4-2A4.5 4.5 0 1 1 32 24H16a4 4 0 0 1 1-6z" />
          <line x1="24" y1="24" x2="24" y2="31" />
          <line x1="12" y1="31" x2="36" y2="31" />
          <rect x="9" y="34" width="7" height="7" rx="1.2" />
          <rect x="20.5" y="34" width="7" height="7" rx="1.2" />
          <rect x="32" y="34" width="7" height="7" rx="1.2" />
        </svg>
      )}
      {variant === "code" && (
        <svg viewBox="0 0 48 48" className="h-full w-full" fill="none" stroke={stroke} strokeOpacity="0.65" strokeWidth="1.4">
          <path d="M10 13h16M10 19h26M14 25h18M14 31h22M10 37h14" strokeLinecap="round" />
          <circle cx="33" cy="13" r="2.2" />
        </svg>
      )}
      {variant === "tree" && (
        <svg viewBox="0 0 48 48" className="h-full w-full" fill="none" stroke={stroke} strokeOpacity="0.65" strokeWidth="1.4">
          <circle cx="24" cy="10" r="3" />
          <circle cx="13" cy="24" r="2.5" />
          <circle cx="35" cy="24" r="2.5" />
          <circle cx="9" cy="37" r="2.2" />
          <circle cx="19" cy="37" r="2.2" />
          <circle cx="35" cy="37" r="2.2" />
          <path d="M24 13v4M24 17c0 3-11 2-11 4.5M24 17c0 3 11 2 11 4.5M13 26.5c0 4-4 4-4 8.3M13 26.5c0 4 6 4 6 8.3M35 26.5v8.3" />
        </svg>
      )}
    </div>
  );
}

export default function BlogDirectory({
  posts,
  onOpenPost,
}: BlogDirectoryProps) {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  // Filter out pure structural cluster placeholders if desired, or keep all readable posts
  const browsablePosts = useMemo(
    () =>
      posts
        .filter((p) => !p.isCluster)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [posts]
  );

  // Build dynamic filter pills matching the screenshot structure
  const filterPills = useMemo(() => {
    const categories = new Set<string>();
    for (const p of browsablePosts) {
      if (p.category) categories.add(p.category);
    }
    const base =
      categories.size > 0
        ? Array.from(categories)
        : ["Systems", "Microcontrollers", "Frontend"];
    return ["All", ...base, "Unrelated", "Series"];
  }, [browsablePosts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();

    return browsablePosts.filter((post) => {
      // Pill filter
      if (activeFilter === "Unrelated") {
        if (post.parentId) return false;
      } else if (activeFilter === "Series") {
        if (!post.parentId) return false;
      } else if (activeFilter !== "All") {
        const needle = activeFilter.toLowerCase();
        const catMatch = (post.category ?? "").toLowerCase() === needle;
        const tagMatch = (post.tags ?? []).some(
          (t) => t.toLowerCase() === needle || t.toLowerCase().includes(needle)
        );
        if (!catMatch && !tagMatch) return false;
      }

      // Search query filter
      if (!q) return true;
      const searchable = [
        post.title,
        post.summary,
        post.date,
        post.category ?? "",
        ...(post.tags ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return searchable.includes(q);
    });
  }, [browsablePosts, activeFilter, query]);

  return (
    <section className="mx-auto w-full max-w-[1060px] px-5 pt-6 pb-16 sm:px-8">
      {/* Toolbar: Search Input + Category Filter Pills + Grid/List Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#141413]/45"
          >
            <circle cx="9" cy="9" r="5.5" />
            <path d="M13.5 13.5L17 17" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search blogs & notes..."
            className="w-full rounded-lg border border-[#141413]/15 bg-[#F7F6F0] py-1.5 pr-3 pl-8 font-mono text-xs text-[#141413] placeholder:text-[#141413]/45 focus:border-[#D95D2B] focus:outline-none"
          />
        </div>

        {/* Topic / Category Pills */}
        <div
          role="tablist"
          aria-label="Filter posts by topic"
          className="flex flex-wrap items-center gap-1.5"
        >
          {filterPills.map((pill) => {
            const isActive = activeFilter === pill;
            return (
              <button
                key={pill}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(pill)}
                className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-xs transition ${
                  isActive
                    ? "border-[#141413]/55 bg-[#E3E1D8] font-semibold text-[#141413]"
                    : "border-[#141413]/15 bg-[#F7F6F0]/80 text-[#141413]/70 hover:border-[#141413]/35 hover:text-[#141413]"
                }`}
              >
                {pill}
              </button>
            );
          })}
        </div>

        {/* Grid / List View Toggle */}
        <div className="inline-flex items-center rounded-lg border border-[#141413]/15 bg-[#F7F6F0] p-0.5 font-mono text-xs">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-pressed={viewMode === "grid"}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 transition ${
              viewMode === "grid"
                ? "bg-[#E3E1D8] font-semibold text-[#141413]"
                : "text-[#141413]/55 hover:text-[#141413]"
            }`}
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
              <rect x="2" y="2" width="5" height="5" rx="1" />
              <rect x="9" y="2" width="5" height="5" rx="1" />
              <rect x="2" y="9" width="5" height="5" rx="1" />
              <rect x="9" y="9" width="5" height="5" rx="1" />
            </svg>
            <span>Grid</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            aria-pressed={viewMode === "list"}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 transition ${
              viewMode === "list"
                ? "bg-[#E3E1D8] font-semibold text-[#141413]"
                : "text-[#141413]/55 hover:text-[#141413]"
            }`}
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 4h10M3 8h10M3 12h10" strokeLinecap="round" />
            </svg>
            <span>List</span>
          </button>
        </div>
      </div>

      {/* Results */}
      {filteredPosts.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-[#141413]/20 bg-[#F7F6F0]/60 py-10 text-center font-mono text-xs text-[#141413]/55">
          No posts match your current search or filter.
        </div>
      ) : viewMode === "grid" ? (
        <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => onOpenPost(post)}
              className="group flex cursor-pointer items-start gap-3 rounded-xl border border-[#141413]/15 bg-[#F7F6F0]/90 p-3 text-left shadow-[0_1px_2px_rgba(20,20,19,0.03)] transition hover:border-[#D95D2B]/65 hover:bg-[#FAF9F4]"
            >
              <SchematicThumbnail variant={inferThumbnail(post)} />

              <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="line-clamp-2 font-mono text-xs font-semibold leading-snug text-[#141413] transition-colors group-hover:text-[#D95D2B]">
                    {post.title}
                  </h3>
                  <span className="shrink-0 font-mono text-[10px] text-[#141413]/45">
                    {post.date}
                  </span>
                </div>

                {post.tags && post.tags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[10px] text-[#141413]/50">
                    {post.tags.slice(0, 3).map((tag) => (
                      <span key={tag}>#{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-5 divide-y divide-[#141413]/10 overflow-hidden rounded-xl border border-[#141413]/15 bg-[#F7F6F0]/90">
          {filteredPosts.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => onOpenPost(post)}
              className="group flex w-full cursor-pointer items-center gap-4 px-4 py-3 text-left transition hover:bg-[#ECEBE4]/60"
            >
              <span className="w-24 shrink-0 font-mono text-[11px] text-[#141413]/50">
                {post.date}
              </span>

              <div className="min-w-0 flex-1">
                <div className="truncate font-mono text-xs font-semibold text-[#141413] transition-colors group-hover:text-[#D95D2B]">
                  {post.title}
                </div>
                <p className="mt-0.5 truncate font-sans text-xs text-[#141413]/65">
                  {post.summary}
                </p>
              </div>

              <div className="hidden shrink-0 items-center gap-2 sm:flex">
                {(post.tags ?? []).slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="rounded bg-[#141413]/6 px-1.5 py-0.5 font-mono text-[10px] text-[#141413]/60"
                  >
                    #{tag}
                  </span>
                ))}
                <span className="font-mono text-xs text-[#141413]/35 transition-colors group-hover:text-[#D95D2B]">
                  &rarr;
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
