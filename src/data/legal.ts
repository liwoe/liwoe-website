export interface LegalSection {
  id: string;
  number: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  authority?: {
    name: string;
    street: string;
    city: string;
    phone: string;
    email: string;
  };
}

export const LEGAL_META = {
  lastUpdated: "December 2026",
  jurisdiction: "Austria / EU",
  email: "liwoe2@gmail.com",
  owner: "Bernhard Käfer",
  location: "Vienna, Austria",
  // We need the street when I would use it for money.
  street: null as string | null,
};

export const IMPRINT_DATA = {
  eyebrow: "Disclosure pursuant to § 25 Austrian Media Act (MedienG)",
  title: "Imprint",
  subtitle: "Information about the media owner and publisher of this personal website.",
  identity: [
    { label: "Media Owner & Publisher", value: LEGAL_META.owner },
    {
      label: "Location",
      value: LEGAL_META.street
        ? `${LEGAL_META.street}, ${LEGAL_META.location}`
        : LEGAL_META.location,
    },
    { label: "Email", value: LEGAL_META.email, href: `mailto:${LEGAL_META.email}` },
  ],
  purpose: {
    label: "Editorial Purpose & Scope",
    text: "Private, non-commercial personal website and blog sharing information about me along with my computer science, software, and hardware projects and technical articles. No goods or services are sold through this website.",
  },
  profiles: [
    { label: "GitHub", url: "https://github.com/liwoe" },
    // Add more profiles if needed (e.g., LinkedIn)
  ],
  copyright: {
    label: "Copyright & Content",
    text: "The content created on this website—especially texts, code examples, graphics, and diagrams—is protected by copyright law. Any reproduction or use beyond statutory limits is not permitted without express consent, unless specific content is explicitly provided under an open-source license.",
  },
  liability: {
    label: "Liability for External Links",
    text: "This website contains links to external third-party websites (such as GitHub repositories or documentation) over whose content I have no control. The respective provider or operator of those linked pages is always responsible for their content.",
  },
};

export const PRIVACY_HIGHLIGHTS = [
  {
    label: "No Tracking Cookies",
    detail: "No ad tracking, no cross-site profiling, and no cookie banner clutter.",
  },
  {
    label: "Minimal Data Processing",
    detail: "Only technically necessary connection data required to deliver the site securely.",
  },
  {
    label: "EU Data Protection Standard",
    detail: "Processed in accordance with the GDPR and the Austrian Telecommunications Act (TKG 2021).",
  },
];

export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: "privacy-basics",
    number: "01",
    title: "General Information",
    paragraphs: [
      "Protecting your personal data is very important to me. I process your data solely in accordance with applicable statutory provisions (GDPR, TKG 2021). In this privacy notice, I inform you about the key aspects of data processing on this website.",
      "When you visit this website, your IP address as well as the start and end of the session are technically processed for the duration of the access. This is necessary to provide the website and ensure system security, constituting a legitimate interest under Art. 6(1)(f) GDPR. Unless stated otherwise below, this data is not processed further.",
    ],
  },
  {
    id: "privacy-controller",
    number: "02",
    title: "Data Controller",
    paragraphs: [
      `${LEGAL_META.owner}, ${LEGAL_META.location}.`,
      `If you have questions about data protection, you can reach me anytime by email at ${LEGAL_META.email}.`,
    ],
  },
  {
    id: "privacy-hosting",
    number: "03",
    title: "Hosting, Delivery & Server Log Files (Cloudflare)",
    paragraphs: [
      "This website is provided and delivered via infrastructure services of Cloudflare, Inc. (101 Townsend St, San Francisco, CA 94107, USA). When you access the website, system-related connection data and log files (including IP address, date, time, requested page, and browser type) are processed. This is technically required to ensure reliable delivery and defend against security threats such as DDoS attacks (legitimate interest under Art. 6(1)(f) GDPR).",
      "Where Cloudflare Web Analytics is used for statistical analysis, it operates in a privacy-friendly manner without cookies on your device and without cross-site user tracking (Art. 6(1)(f) GDPR).",
      "Any transfer of data to the United States takes place under the EU-U.S. Data Privacy Framework, under which Cloudflare, Inc. is certified, as well as EU Standard Contractual Clauses (Data Processing Addendum).",
    ],
  },
  {
    id: "privacy-contact",
    number: "04",
    title: "Contacting Me by Email",
    paragraphs: [
      "If you contact me by email, the details you provide (such as your name, email address, and message content) are stored for six months to handle your inquiry and in case of follow-up questions.",
      "Processing is based on my legitimate interest in efficiently handling inquiries (Art. 6(1)(f) GDPR) or taking steps prior to entering into a contract (Art. 6(1)(b) GDPR), such as job or project inquiries. This data is not shared with third parties without your consent.",
    ],
  },
  {
    id: "privacy-cookies",
    number: "05",
    title: "Cookies & Local Storage",
    paragraphs: [
      "This website does not use analytics, marketing, or advertising cookies. There is no tracking of your usage across multiple websites.",
      "If technically necessary storage mechanisms (such as for proper rendering or infrastructure security features) are used, this is done on the basis of legitimate interest under Art. 6(1)(f) GDPR and § 165(3) TKG 2021.",
    ],
  },
  {
    id: "privacy-assets",
    number: "06",
    title: "Local Fonts & External Links",
    paragraphs: [
      "All fonts, graphics, and media on this website are hosted and embedded locally, so merely opening a page does not trigger automatic data transfers to external font or media providers.",
      "When you click external links (for example, to GitHub), you leave this website. From that point on, the privacy policies of the linked platform apply.",
    ],
  },
  {
    id: "privacy-rights",
    number: "07",
    title: "Your Rights & Right to Lodge a Complaint",
    paragraphs: [
      `Regarding your processed data, you generally have the rights of access, rectification, erasure, restriction of processing, data portability, withdrawal of consent, and objection. Contact me anytime at ${LEGAL_META.email}.`,
      "If you believe that the processing of your data violates data protection law or that your data protection rights have been infringed, you can lodge a complaint with me or with the competent supervisory authority:",
    ],
    authority: {
      name: "Austrian Data Protection Authority (Österreichische Datenschutzbehörde)",
      street: "Barichgasse 40–42",
      city: "1030 Vienna, Austria",
      phone: "+43 1 52 152-0",
      email: "dsb@dsb.gv.at",
    },
  },
];
