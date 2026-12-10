import { useState } from "react";
import { SKILL_GROUPS, SKILLS, type SkillGroup } from "../../data/about";

export default function SkillConstellation() {
  const [hoveredGroup, setHoveredGroup] = useState<SkillGroup | null>(null);

  return (
    <section className="rounded-3xl border border-[#2B211C]/12 bg-[#FAF8F3]/88 p-6 shadow-[0_14px_34px_-22px_rgba(43,33,28,0.28)] backdrop-blur-md sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#1E1714]">
            Tools I actually use
          </h2>
          <p className="mt-1 text-sm text-[#6A5A50]">
            Hover a category to highlight where it fits.
          </p>
        </div>

        {/* Hover filter chips */}
        <div
          className="flex flex-wrap gap-1.5"
          onMouseLeave={() => setHoveredGroup(null)}
        >
          {SKILL_GROUPS.map((group) => {
            const active = hoveredGroup === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onMouseEnter={() => setHoveredGroup(group.id)}
                onFocus={() => setHoveredGroup(group.id)}
                onBlur={() => setHoveredGroup(null)}
                onClick={() =>
                  setHoveredGroup((prev) => (prev === group.id ? null : group.id))
                }
                className={`rounded-full border px-3.5 py-1 font-mono text-xs transition-all duration-200 ${
                  active
                    ? "border-[#2B211C] bg-[#2B211C] text-[#FAF8F3]"
                    : "border-[#2B211C]/15 bg-[#EFECE3] text-[#4E3E35] hover:border-[#8B5A3C]/50"
                }`}
              >
                {group.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* All skills visible at once; hover lifts and warms matching pills */}
      <div className="mt-6 flex flex-wrap gap-2.5">
        {SKILLS.map((skill) => {
          const isMatch = hoveredGroup === null || hoveredGroup === skill.group;
          const isSpotlight = hoveredGroup === skill.group;

          return (
            <span
              key={skill.name}
              onMouseEnter={() => setHoveredGroup(skill.group)}
              onMouseLeave={() => setHoveredGroup(null)}
              className={`cursor-default rounded-xl border px-3.5 py-2 font-mono text-xs font-medium transition-all duration-200 ${
                isSpotlight
                  ? "-translate-y-0.5 border-[#B85D38] bg-[#B85D38] text-[#FAF8F3] shadow-[0_8px_18px_-10px_rgba(184,93,56,0.7)]"
                  : isMatch
                    ? "border-[#2B211C]/12 bg-[#F1EDE4] text-[#2B211C] hover:-translate-y-0.5 hover:border-[#8B5A3C]/45"
                    : "border-[#2B211C]/6 bg-[#F1EDE4]/45 text-[#2B211C]/35"
              }`}
            >
              {skill.name}
            </span>
          );
        })}
      </div>
    </section>
  );
}
