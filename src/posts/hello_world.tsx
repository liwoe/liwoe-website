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
        Most technical blogs force linear chronology onto nonlinear ideas. A
        debugging session on memory layout turns into a custom allocator, which
        eventually spirals into writing a tiny compiler backend.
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
