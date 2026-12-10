export type SkillGroup = "systems" | "embedded" | "web" | "infra";

export interface SkillItem {
  name: string;
  group: SkillGroup;
}

export interface DeskBuild {
  title: string;
  context: string;
  detail: string;
}

export interface WorkExperience {
  role: string;
  org: string;
  period: string;
  detail: string;
}

export const ABOUT = {
  name: "Bernhard Käfer",
  role: "Computer Science at TU Wien",
  location: "Vienna, Austria",
  portraitUrl:
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=80",
  portraitCaption: "You can probably find me tinkering behind my PC with a cup of coffee",
  cvUrl: "/cv/Bernhard_Kaefer_CV.pdf",
  cvFileName: "Bernhard_Kaefer_CV.pdf",
  email: "liwoe2@gmail.com",
  githubUrl: "https://github.com/liwoe",
  linkedinUrl: "https://linkedin.com/in/liwoe",
  introLead:
    "My interests are especially in medical informatics and writing software from scratch.",
  introBody:
    "Currently I am studying Computer Science at TU Wien. I spend most of my free time with my Linux server stack which runs docker. I also care a lot about cyber security, FOSS, wiring up microcontrollers, and am obsessed with clean, fast web interfaces.",
  education: {
    degree: "B.Sc. Computer Science (3 semesters)",
    school: "TU Wien",
    location: "Vienna",
    focus: "Digital Health, algorithms, software engineering, computer systems.",
    languages: "German (native), English (fluent)",
  },
  availabilityNote:
    "I am seeking full-time internships (during July - August), or menial jobs (8h a week) in Full-Stack engineering, Backend/Infrastructure, and Digital Health. I am experienced in containerized deployments (Docker), networking (Tailscale, Cloudflare Tunnels), and building end to end applications.",
};

export const SKILL_GROUPS: { id: SkillGroup; label: string }[] = [
  { id: "systems", label: "Systems" },
  { id: "embedded", label: "Hardware" },
  { id: "web", label: "Frontend" },
  { id: "infra", label: "Infrastructure" },
];

export const SKILLS: SkillItem[] = [
  { name: "Rust", group: "systems" },
  { name: "C / C++", group: "systems" },
  { name: "Python", group: "systems" },
  { name: "SQL", group: "systems" },
  { name: "Git", group: "systems" },
  { name: "Raspberry Pi / Pico", group: "embedded" },
  { name: "ESP32", group: "embedded" },
  { name: "RTOS", group: "embedded" },
  { name: "NFC / RFID", group: "embedded" },
  { name: "Circuit Prototyping", group: "embedded" },
  { name: "TypeScript", group: "web" },
  { name: "React", group: "web" },
  { name: "Vite", group: "web" },
  { name: "Tailwind CSS", group: "web" },
  { name: "HTML / CSS", group: "web" },
  { name: "Linux", group: "infra" },
  { name: "Docker Compose", group: "infra" },
  { name: "Traefik", group: "infra" },
  { name: "Tailscale", group: "infra" },
  { name: "Bash / Fish", group: "infra" },
];

export const WORK_EXPERIENCE: WorkExperience[] = [
  {
    role: "Zivildienst · Rettungssanitäter (EMT)",
    org: "Rotes Kreuz",
    period: "9 months · 48h/week",
    detail: "Certified paramedic/EMT in emergency medical and patient transport service.",
  },
  {
    role: "Electronics & PCB Intern",
    org: "ZKW Group",
    period: "1 month · 40h/week",
    detail: "Worked on circuit boards and electronics for automotive lighting systems.",
  },
  {
    role: "Youth Swim Coach",
    org: "Swim Club",
    period: "1 year · 8h/week",
    detail: "Taught swimming fundamentals and technique to children around age 8.",
  },
  {
    role: "Dance Teaching Assistant & Event Support",
    org: "Dance School",
    period: "1 year · 8h/week",
    detail: "Assisted classes in Standard & Latin ballroom and helped organize events like dance brunches.",
  },
];

export const RECENT_BUILDS: DeskBuild[] = [
  {
    title: "Self hosting",
    context: "Ubuntu · Docker · Reverse proxy · Tailscale ",
    detail:
      "I am hosting multiple containers running custom applications (including this website) and automation bots. It is a zero trust architecture with automated TLS (via. Traefik), and because of the encrypted VPN mesh routing it is even more secure than many conventional corporate setups."
  },
  {
    title: "Microcontroller Hardware Builds",
    context: "Pi 3 · Motor Drivers · NFC",
    detail:
      "NFC access lock for my student dorm safe. It only unlocks if a user signs a digital liability waiver on the web. The microcontroller then reads the NFC of the user and opens the lock via controlling the motor. Timestamp and UID get saved in a hash chained database.",
  },
  {
    title: "Multiple Websites",
    context: "TypeScript · React · Vite · Tailwind CSS",
    detail:
      "Custom websites that get hosted on my server, and exposed using Cloudflare tunnels, for example this website you are currently reading.",
  },
  {
    title: "Peer Network",
    context: "Rust · P2P · Post-Quantum Crypto · Blockchain",
    detail:
      "By far my biggest project: it focuses on peer-to-peer distribution making them more secure by implementing it as a mixnet with post-quantum encryption. It also uses blockchains to create a custom Cryptocoin",
  },
];

export const OFF_SCREEN = [
  { 
    label: "Dancing", 
    note: "I competed in several standard tournaments in Austria.",
    icon: "swimming-lifting.svg",
  },
  { 
    label: "Swimming & Lifting", 
    note: "Former competitive swimmer, it still gets me off my mind.",
    icon: "dancing.svg",
  },
  { 
    label: "Tinkering", 
    note: "Microcontrollers, Linux ricing, and building projects I use.",
    icon: "tinkering.svg",
  },
];
