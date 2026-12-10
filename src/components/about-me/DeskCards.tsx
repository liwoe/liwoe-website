import {
  ABOUT,
  OFF_SCREEN,
  RECENT_BUILDS,
  WORK_EXPERIENCE,
} from "../../data/about";

export default function DeskCards() {
  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Dark Espresso/Mocha Card: Education, Experience & Quick Facts */}
      <article className="flex flex-col justify-between rounded-3xl border border-[#D29B73]/30 bg-[#322620] p-7 text-[#F3EFE6] shadow-[0_20px_44px_-22px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(250,247,242,0.08)] transition-transform duration-300 hover:-translate-y-1 lg:col-span-5 lg:-rotate-[0.6deg] lg:hover:rotate-0">
        <div>
          {/* Education */}
          <p className="font-mono text-xs uppercase tracking-wider text-[#D29B73]">
            Background
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#FAF7F2]">
            {ABOUT.education.degree}
          </h2>
          <p className="mt-1 font-mono text-sm text-[#C7B8AA]">
            {ABOUT.education.school} · {ABOUT.education.location}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-[#DDD3C8]">
            {ABOUT.education.focus}
          </p>

          {/* Work Experience */}
          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="font-mono text-xs uppercase tracking-wider text-[#D29B73]">
              Experience
            </p>

            <ul className="mt-3.5 space-y-3.5">
              {WORK_EXPERIENCE.map((item) => (
                <li key={item.role} className="text-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                    <span className="font-semibold text-[#FAF7F2]">
                      {item.role}
                    </span>
                    <span className="font-mono text-[11px] text-[#A99789]">
                      {item.period}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-[#D29B73]/90">
                    {item.org}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#DDD3C8]/85">
                    {item.detail}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer Quick Facts */}
        <div className="mt-7 space-y-3 border-t border-white/10 pt-5 text-sm">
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

      {/* Open Dark-Canvas Editorial Strip: Beyond the Keyboard */}
      <article className="relative py-8 lg:col-span-12 lg:py-10">
        {/* Subtle top hairline rail nudged slightly closer to the section content */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-3 flex items-center sm:top-4"
        >
          <div className="h-px w-full bg-gradient-to-r from-[#D29B73]/25 via-[#D29B73]/10 to-[#D29B73]/25" />
        </div>

        <div className="grid grid-cols-1 gap-8 pt-1 lg:grid-cols-12 lg:items-start lg:pt-2">
          {/* Left Column: Quiet Editorial Header */}
          <div className="lg:col-span-4 lg:pr-6">
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#D29B73]">
              Away from the screen
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#A99789]">
              A few things that keep the rest of life balanced.
            </p>
          </div>

          {/* Right Column: Open Ruled Ledger (No nested boxes, no tilt) */}
          <div className="lg:col-span-8">
            {OFF_SCREEN.map((item) => (
              <div
                key={item.label}
                className="group relative flex items-start gap-4 rounded-2xl border-b border-[#D29B73]/15 px-3 py-4 transition-colors duration-200 first:pt-2 hover:bg-[#322620]/65 sm:items-center sm:gap-5 sm:px-4"
              >
                {/* Left accent pill that illuminates on hover */}
                <span
                  aria-hidden="true"
                  className="absolute inset-y-4 left-0 w-0.5 rounded-full bg-[#D29B73] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                />

                {/* Warm Oat Circular Stamp (keeps dark SVG strokes crisp) */}
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D29B73]/30 bg-[#F4EFE4] shadow-sm transition-transform duration-200 group-hover:scale-105">
                  <img
                    src={`/about-me/${item.icon}`}
                    alt=""
                    aria-hidden="true"
                    className="h-5 w-5 object-contain"
                  />
                </div>

                {/* Text Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-base font-semibold text-[#FAF7F2] transition-colors group-hover:text-[#E3B28C]">
                      {item.label}
                    </h3>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#C7B8AA]">
                    {item.note}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom hairline rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center"
        >
          <div className="h-px w-full bg-gradient-to-r from-[#D29B73]/25 via-[#D29B73]/10 to-[#D29B73]/25" />
        </div>
      </article>
    </section>
  );
}
