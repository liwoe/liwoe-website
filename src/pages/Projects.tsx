interface PageProps {
  onBack: () => void;
}

export default function Projects({ onBack }: PageProps) {
  return (
    <main
      style={{ viewTransitionName: "active-card" }}
      className="min-h-[100dvh] w-full bg-[#ECEBE4] p-8 text-[#141413] sm:p-14"
    >
      <button
        type="button"
        onClick={onBack}
        className="mb-8 rounded-xl border border-[#141413]/20 px-4 py-2 font-mono text-xs font-semibold hover:bg-[#141413] hover:text-[#ECEBE4]"
      >
        ← BACK TO DECK
      </button>

      <h1 className="text-4xl font-bold tracking-tight">Projects</h1>
      {/* Page content */}
    </main>
  );
}
