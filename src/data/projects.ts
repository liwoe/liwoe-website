export const PALETTE = {
  base: "#1a1715",
  railMuted: "#2b2520",
  rail: "#3b332c",
  dot: "#4d4239",
  amber: "#d49a6a",
  terracotta: "#e07a47",
} as const;

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  year: string;
  category: string;
  status: string;
  summary: string;
  architectureNote: string;
  highlights: string[];
  stack: string[];
  metrics: ProjectMetric[];
  repoUrl?: string;
  liveUrl?: string;
  visualKind: "mesh" | "hardware" | "engine";
}

export const PROJECTS: ProjectItem[] = [
  {
    id: "kestrel-net",
    index: "01",
    title: "Kestrel Mesh",
    subtitle: "Zero-trust peer-to-peer file router with onion-layered frames",
    year: "2026",
    category: "SYSTEMS // NETWORKING",
    status: "ACTIVE BUILD",
    summary:
      "A lightweight decentralized transport layer written from scratch to move encrypted chunks across untrusted relays without central trackers or metadata leakage.",
    architectureNote:
      "Fixed-size 4 KiB cells travel through three ephemeral hops. Each relay peels a single symmetric layer, validates the MAC, and forwards over multiplexed UDP streams.",
    highlights: [
      "Custom framing protocol with constant-size packet padding",
      "Async event loop handling 1,200+ concurrent peer circuits",
      "Deterministic chaos-testing harness for simulated packet loss",
    ],
    stack: ["Rust", "Tokio", "Noise Protocol", "UDP", "SQLite"],
    metrics: [
      { label: "CELL SIZE", value: "4096 B" },
      { label: "HOP LATENCY", value: "~18 ms" },
      { label: "BINARY", value: "2.4 MB" },
    ],
    repoUrl: "https://github.com",
    visualKind: "mesh",
  },
  {
    id: "espresso-lock",
    index: "02",
    title: "VaultGate Controller",
    subtitle: "NFC-actuated physical access module with tamper-evident ledger",
    year: "2026",
    category: "EMBEDDED // HARDWARE",
    status: "DEPLOYED",
    summary:
      "An embedded microcontroller lock combining dual-antenna NFC authentication, a custom H-bridge motor stage, and an append-only hash-chained audit log.",
    architectureNote:
      "Every badge scan is verified locally against salted UID hashes before driving the deadbolt actuator. Access events are chained with SHA-256 and synced to a local web dashboard.",
    highlights: [
      "Sub-120 ms NFC handshake with hardware watchdog recovery",
      "Hash-chained SQLite audit trail to detect log tampering",
      "3D-printed enclosure with recessed status LEDs and USB-C service port",
    ],
    stack: ["C++", "Python", "PN532 NFC", "FastAPI", "TypeScript"],
    metrics: [
      { label: "UNLOCK TIME", value: "110 ms" },
      { label: "IDLE DRAW", value: "14 mA" },
      { label: "UPTIME", value: "99.9%" },
    ],
    repoUrl: "https://github.com",
    liveUrl: "https://example.com",
    visualKind: "hardware",
  },
  {
    id: "loom-canvas",
    index: "03",
    title: "Loom Graph Studio",
    subtitle: "Interactive spatial note engine with physics-driven layout",
    year: "2025",
    category: "FRONTEND // GRAPHICS",
    status: "SHIPPED",
    summary:
      "A browser-based spatial workspace that turns markdown notes and LaTeX equations into an interactive force-directed graph rendered at 120 FPS.",
    architectureNote:
      "Separates simulation from rendering: a quadtree Barnes-Hut solver computes node repulsion in a worker thread while a custom Canvas2D pipeline handles crisp retina typography and Bézier edges.",
    highlights: [
      "Zero-dependency Bézier edge router with collision avoidance",
      "Keyboard-first command palette and Vim-style viewport panning",
      "Offline-first IndexedDB persistence with instant JSON export",
    ],
    stack: ["TypeScript", "React", "Canvas 2D", "Web Workers", "Tailwind"],
    metrics: [
      { label: "FRAME TIME", value: "4.2 ms" },
      { label: "MAX NODES", value: "2,500+" },
      { label: "BUNDLE", value: "48 kB" },
    ],
    repoUrl: "https://github.com",
    liveUrl: "https://example.com",
    visualKind: "engine",
  },
];
