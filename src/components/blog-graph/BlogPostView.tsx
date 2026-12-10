import type { BlogPost } from "./types";

interface BlogPostViewProps {
  post: BlogPost;
  parentPost: BlogPost | null;
  childPosts: BlogPost[];
  onBackToTimeline: () => void;
  onNavigatePost: (post: BlogPost) => void;
}

export default function BlogPostView({
  post,
  parentPost,
  childPosts,
  onBackToTimeline,
  onNavigatePost,
}: BlogPostViewProps) {
  const PostComponent = post.Component;

  return (
    <article className="mx-auto max-w-3xl py-8 sm:py-14">
      <button
        type="button"
        onClick={onBackToTimeline}
        className="deck-terminal-font mb-8 rounded-xl border border-[#141413]/20 px-4 py-2 font-mono text-xs font-semibold transition hover:bg-[#141413] hover:text-[#ECEBE4]"
      >
        ← BACK TO LIFELINE
      </button>

      <header className="border-b border-[#141413]/15 pb-8">
        <div className="mb-3 flex flex-wrap items-center gap-3 font-mono text-xs">
          <span className="font-semibold text-[#D95D2B]">{post.date}</span>
          {post.readingTime && (
            <span className="text-[#141413]/55">· {post.readingTime}</span>
          )}
          <span className="rounded-md bg-[#141413]/10 px-2 py-0.5 text-[11px] text-[#141413]/75">
            {post.parentId ? "branched" : "lifeline"}
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {post.title}
        </h1>

        <p className="mt-3 text-base text-[#141413]/70">{post.summary}</p>

        {parentPost && (
          <button
            type="button"
            onClick={() => onNavigatePost(parentPost)}
            className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-[#141413]/65 transition hover:text-[#D95D2B]"
          >
            <span>↳ branched from:</span>
            <span className="underline underline-offset-4">
              {parentPost.title}
            </span>
          </button>
        )}
      </header>

      {/* Renders your custom TSX blog content directly */}
      <div className="mt-8 space-y-5 text-base leading-relaxed text-[#141413]/85">
        <PostComponent />
      </div>

      {/* Branched follow-ups */}
      {childPosts.length > 0 && (
        <section className="mt-14 border-t border-[#141413]/15 pt-8">
          <h3 className="mb-4 font-mono text-xs font-semibold uppercase tracking-wider text-[#141413]/55">
            Branched from this post
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {childPosts.map((child) => (
              <button
                key={child.id}
                type="button"
                onClick={() => onNavigatePost(child)}
                className="rounded-2xl border border-[#141413]/15 p-4 text-left transition hover:border-[#D95D2B]"
              >
                <div className="font-mono text-[11px] text-[#D95D2B]">
                  {child.date}
                </div>
                <div className="mt-1 font-semibold">{child.title}</div>
                <p className="mt-1 line-clamp-2 text-xs text-[#141413]/65">
                  {child.summary}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
