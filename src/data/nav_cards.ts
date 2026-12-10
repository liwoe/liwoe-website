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
  variant: "dossier" | "terminal" | "image";
  image?: string;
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
    variant: "image",
    image: "/cards/projects.webp",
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
    variant: "image",
    image: "/cards/blog.webp",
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
    id: "workflow",
    index: "05",
    tag: "LINUX // SETUP",
    title: "Workflow",
    subtitle:
      "My daily Arch / CachyOS environment, Hyprland config, terminal tooling, and dotfiles.",
    cta: "VIEW WORKFLOW",
    href: "/workflow",
    variant: "image",
    image: "/cards/workflow.webp",
  },
  {
    id: "legal",
    index: "06",
    tag: "IMPRESSUM // GDPR",
    title: "Legal & Privacy",
    subtitle:
      "Impressum, privacy policy, site disclosures, and how data is handled on this domain.",
    cta: "VIEW LEGAL",
    href: "/legal",
    variant: "image",
    image: "/cards/legal.webp",
  },
];
