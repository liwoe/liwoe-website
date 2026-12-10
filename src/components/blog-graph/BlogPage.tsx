import { useMemo, useState } from "react";
import BlogBackground from "./BlogBackground";
import BlogDirectory from "./BlogDirectory";
import BlogLifelineHero from "./BlogLifelineHero";
import BlogPostView from "./BlogPostView";
import type { BlogModule, BlogPost } from "./types";

interface BlogPageProps {
  onBack: () => void;
}

// Automatically loads all TSX blog posts from ./posts/*.tsx
const postModules = import.meta.glob<BlogModule>("./posts/*.tsx", {
  eager: true,
});

function loadPosts(): BlogPost[] {
  return Object.entries(postModules)
    .map(([filePath, mod]) => {
      const id =
        filePath
          .split("/")
          .pop()
          ?.replace(/\.tsx?$/, "") ?? filePath;

      return {
        id,
        ...mod.meta,
        Component: mod.default,
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

export default function BlogPage({ onBack }: BlogPageProps) {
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
