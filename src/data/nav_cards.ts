export interface NavCardItem {
  id: string;
  index: string;
  tag: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  external?: boolean;
  secondaryCta?: { label: string; href: string };
  copyValue?: string;
  variant: "dossier" | "blueprint" | "editorial" | "terminal" | "circuit" | "signal";
}

export const NAV_CARDS: NavCardItem[] = [
  {
    id: "about",
    index: "01",
    tag: "PROFILE // RESUME",
    title: "About Me",
    subtitle:
      "Background, engineering focus, CV download, and the problems I enjoy solving across software and hardware.",
    cta: "OPEN PROFILE",
    href: "/about",
    secondaryCta: { label: "RESUME PDF ↗", href: "/resume.pdf" },
    variant: "dossier",
  },
  {
    id: "projects",
    index: "02",
    tag: "SELECTED WORK",
    title: "Projects",
    subtitle:
      "Deep dives into production builds, systems architecture, and interactive prototypes from scratch.",
    cta: "VIEW PROJECTS",
    href: "/projects",
    variant: "blueprint",
  },
  {
    id: "blog",
    index: "03",
    tag: "ENGINEERING LOG",
    title: "Blog & Notes",
    subtitle:
      "Write-ups on debugging gnarly problems, system design trade-offs, and technical experiments.",
    cta: "READ LOGS",
    href: "/blog",
    variant: "editorial",
  },
  {
    id: "github",
    index: "04",
    tag: "OPEN SOURCE",
    title: "GitHub",
    subtitle:
      "Source code, crates, tools, and commit history—inspect how everything is actually built.",
    cta: "OPEN GITHUB",
    href: "https://github.com/your-username",
    external: true,
    variant: "terminal",
  },
  {
    id: "lab",
    index: "05",
    tag: "EMBEDDED & INFRA",
    title: "Lab & Hardware",
    subtitle:
      "Microcontroller builds, physical interfaces, and self-hosted infrastructure running at home.",
    cta: "ENTER LAB",
    href: "/lab",
    variant: "circuit",
  },
  {
    id: "contact",
    index: "06",
    tag: "DIRECT CHANNEL",
    title: "Contact",
    subtitle:
      "Hiring, collaborating, or talking engineering? Copy my email in one click or reach out directly.",
    cta: "COPY EMAIL",
    href: "mailto:hello@nozomi-home.art",
    copyValue: "hello@nozomi-home.art",
    variant: "signal",
  },
];
