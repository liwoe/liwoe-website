import { ABOUT, OFF_SCREEN, RECENT_BUILDS } from "../../data/about";

export default function DeskCards() {
  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Dark Espresso/Mocha Card: Education & Quick Facts for Recruiters */}
      <article className="flex flex-col justify-between rounded-3xl border border-[#D29B73]/30 bg-[#322620] p-7 text-[#F3EFE6] shadow-[0_20px_44px_-22px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(250,247,242,0.08)] transition-transform duration-300 hover:-translate-y-1 lg:col-span-5 lg:-rotate-[0.6deg] lg:hover:rotate-0">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#D29B73]">
            Background
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#FAF7F2]">
            {ABOUT.education.degree}
          </h2>
          <p className="mt-1 font-mono text-sm text-[#C7B8AA]">
            {ABOUT.education.school} · {ABOUT.education.location}
          </p>

          <p className="mt-5 text-sm leading-relaxed text-[#DDD3C8]">
            {ABOUT.education.focus}
          </p>
        </div>

        <div className="mt-8 space-y-3 border-t border-white/10 pt-5 text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-mono text-xs text-[#A99789]">Languages</span>
            <span className="text-right text-[#F3EFE6]">
              {ABOUT.education.languages}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-mono text-xs text-[#A99789]">Currently</span>
            <span className="text-right text-[#E3B28C]">
              Open to internships & working-student roles
            </span>
          </div>
        </div>
      </article>

      {/* Warm Oat Card: Concrete Builds */}
      <article className="rounded-3xl border border-[#2B211C]/12 bg-[#FAF8F3]/90 p-7 shadow-[0_14px_34px_-22px_rgba(43,33,28,0.28)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-1 lg:col-span-7 lg:rotate-[0.5deg] lg:hover:rotate-0">
        <p className="font-mono text-xs uppercase tracking-wider text-[#9A5839]">
          What I spend my time building
        </p>

        <div className="mt-5 divide-y divide-[#2B211C]/10">
          {RECENT_BUILDS.map((build) => (
            <div
              key={build.title}
              className="group py-4 first:pt-0 last:pb-0"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-bold text-[#1E1714] transition-colors group-hover:text-[#B85D38]">
                  {build.title}
                </h3>
                <span className="font-mono text-[11px] text-[#7A6457]">
                  {build.context}
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4E433D]">
                {build.detail}
              </p>
            </div>
          ))}
        </div>
      </article>

      {/* Full-width Playful Cream Strip: Beyond the Keyboard */}
      <article className="rounded-3xl border border-[#2B211C]/12 bg-[#F4EFE4]/85 p-6 backdrop-blur-md sm:p-7 lg:col-span-12">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
          <div className="md:col-span-4">
            <h2 className="text-lg font-bold tracking-tight text-[#1E1714]">
              Away from the screen
            </h2>
            <p className="mt-1 text-sm text-[#6A5A50]">
              A few things that keep the rest of life balanced.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:col-span-8">
            {OFF_SCREEN.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-[#2B211C]/10 bg-[#FAF8F3] p-4 transition-all duration-200 hover:-translate-y-1 hover:border-[#B85D38]/40 hover:shadow-[0_10px_24px_-16px_rgba(43,33,28,0.35)]"
              >
                <div className="font-semibold text-[#1E1714]">{item.label}</div>
                <p className="mt-1 text-xs leading-relaxed text-[#64554C]">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </article>
    </section>
  );
}
