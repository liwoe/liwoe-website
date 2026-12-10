import { useMemo, useState } from "react";
import BlogBackground from "../components/blog-graph/BlogBackground";
import BlogDirectory from "../components/blog-graph/BlogDirectory";
import BlogLifelineHero from "../components/blog-graph/BlogLifelineHero";
import BlogPostView from "../components/blog-graph/BlogPostView";
import type { BlogModule, BlogPost } from "../components/blog-graph/types";

interface BlogPageProps {
  onBack: () => void;
}

// Scans all standard post locations; add your folder here if named differently
const postModules = import.meta.glob<Partial<BlogModule>>(
  [
    "../posts/**/*.tsx",
    "../blog/**/*.tsx",
    "../blogs/**/*.tsx",
    "../blog_posts/**/*.tsx",
    "../content/**/*.tsx",
    "../data/blog/**/*.tsx",
    "../data/posts/**/*.tsx",
    "../data/blog_posts/**/*.tsx",
    "../components/blog/posts/**/*.tsx",
  ],
  { eager: true }
);

function loadPosts(): BlogPost[] {
  const seenIds = new Set<string>();
  const loaded: BlogPost[] = [];

  for (const [filePath, mod] of Object.entries(postModules)) {
    if (
      !mod?.meta ||
      typeof mod.meta.title !== "string" ||
      typeof mod.meta.date !== "string" ||
      typeof mod.default !== "function"
    ) {
      continue;
    }

    const id =
      filePath
        .split("/")
        .pop()
        ?.replace(/\.tsx?$/, "") ?? filePath;

    if (seenIds.has(id)) continue;
    seenIds.add(id);

    loaded.push({
      id,
      ...mod.meta,
      Component: mod.default,
    });
  }

  return loaded.sort((a, b) => a.date.localeCompare(b.date));
}

export default function Blog({ onBack }: BlogPageProps) {
  const posts = useMemo(() => loadPosts(), []);
  const [activePostId, setActivePostId] = useState<string | null>(null);

  const activePost = useMemo(
    () => posts.find((p) => p.id === activePostId) ?? null,
    [posts, activePostId]
  );

  const parentPost = useMemo(() => {
    if (!activePost?.parentId) return null;
    return posts.find((p) => p.id === activePost.parentId) ?? null;
  }, [posts, activePost]);

  const childPosts = useMemo(() => {
    if (!activePost) return [];
    return posts.filter((p) => p.parentId === activePost.id);
  }, [posts, activePost]);

  const readablePostCount = useMemo(
    () => posts.filter((p) => !p.isCluster).length,
    [posts]
  );

  const handleOpenPost = (post: BlogPost) => {
    setActivePostId(post.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <BlogBackground>
      {activePost ? (
        <div className="px-5 sm:px-8">
          <BlogPostView
            post={activePost}
            parentPost={parentPost}
            childPosts={childPosts}
            onBackToTimeline={() => setActivePostId(null)}
            onNavigatePost={handleOpenPost}
          />
        </div>
      ) : (
        <main className="w-full">
          <BlogLifelineHero
            posts={posts}
            totalPostCount={readablePostCount}
            onOpenPost={handleOpenPost}
            onBack={onBack}
          />
          <BlogDirectory posts={posts} onOpenPost={handleOpenPost} />
        </main>
      )}
    </BlogBackground>
  );
}
