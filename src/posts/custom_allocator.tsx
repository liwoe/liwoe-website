import Math from "../components/blog-graph/Math";
import type { BlogMeta } from "../components/blog-graph/types";

export const meta: BlogMeta = {
  title: "Custom Allocator",
  date: "2025-03-14",
  summary:
    "Implementing an arena and segregated free-list allocator from scratch to eliminate heap fragmentation.",
  tags: ["rust", "systems", "memory"],
  readingTime: "6 min read",
  parentId: "hello_world",
  branchSide: "left",
  category: "Systems",
  thumbnail: "compiler",
};

export default function CustomAllocatorPost() {
  return (
    <>
      <p>
        Standard general-purpose allocators optimize for unknown workloads,
        trading predictable latency for broad compatibility. When frame times
        or tight simulation loops matter, owning your memory layout changes
        everything.
      </p>

      <h2 className="pt-3 font-mono text-lg font-bold tracking-tight text-[#141413]">
        Alignment &amp; Pointer Arithmetic
      </h2>

      <p>
        Every allocation must satisfy the target type&apos;s alignment
        requirement <Math tex="A = 2^k" /> by rounding the current bump cursor
        upward to the next multiple of <Math tex="A" />:
      </p>

      <Math
        block
        tex="\text{aligned}(p, A) = (p + A - 1) \land \neg(A - 1)"
      />

      <p>
        With an arena backing transient per-frame allocations and a small
        free-list handling long-lived objects, allocation overhead drops to a
        single pointer increment and bulk resets become{" "}
        <Math tex="\mathcal{O}(1)" />.
      </p>
    </>
  );
}
