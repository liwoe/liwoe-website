import type { BlogMeta } from "../components/blog-graph/types";

export const meta: BlogMeta = {
  title: "Hello, World / Start",
  date: "2024-12-09",
  summary:
    "Why I built a branching timeline for notes on systems programming, embedded hardware, and tools written from scratch.",
  tags: ["meta", "writing"],
  readingTime: "2 min read",
  isRoot: true,
  thumbnail: "tree",
};

export default function HelloWorldPost() {
  return (
    <>
      <p>
        I have decided to start this personal blog, in order to learn new stuff, and also to share my opinion on certain topics.
        This blog will be written <b>fully without</b> any AI slop at all.
      </p>

      <h2 className="pt-3 font-mono text-lg font-bold tracking-tight text-[#141413]">
        How this archive works
      </h2>

      <p>
        Every entry starts from this root node. Standalone notes stay anchored
        to the central lifeline, while deeper series branch outward so you can
        trace how one experiment led directly into the next.
      </p>
    </>
  );
}
