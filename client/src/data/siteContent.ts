export interface NavItem {
  label: string;
  href: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  location: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  details: string[];
}

export interface ProjectItem {
  title: string;
  summary: string;
  description: string;
  tags: string[];
  githubUrl?: string;
  liveUrl?: string;
  impact?: string;
  /** Optional extra labeled links (e.g. individual PRs) rendered as buttons. */
  links?: { label: string; url: string }[];
  /** Release label shown as a badge, e.g. "v2.0". */
  version?: string;
  /** Short motto under the title, e.g. "Hunt · Collect · Organize". */
  tagline?: string;
  /** Path to a logo mark under client/public/assets; falls back to an icon tile. */
  logo?: string;
  /** Headline numbers rendered as a compact stat strip. */
  stats?: { value: string; label: string }[];
  /** Capability tiles — a short title and a one-line detail each. */
  highlights?: { title: string; detail: string }[];
}

export interface CertificationItem {
  name: string;
  shortName: string;
  issuer: string;
  year: string;
  status: "Active" | "In Progress" | "Planned";
  category?: string;
  badgeSrc?: string;
}

// Newest first. The first one is the current job: the site's title line, page
// descriptions and structured data all read it.
export const EXPERIENCES: ExperienceItem[] = [
  {
    role: "Senior Security Engineer",
    company: "JPMorganChase",
    period: "2025 - Present",
    location: "Plano, TX",
  },
  {
    role: "Solutions Architect Security Specialist",
    company: "Amazon Web Services",
    period: "2024 - 2025",
    location: "Dallas, TX",
  },
  {
    role: "Principal Cloud Security Engineer",
    company: "Science Applications International Corporation",
    period: "2023 - 2024",
    location: "Dallas, TX",
  },
  {
    role: "Cloud Security Engineer",
    company: "Amazon Web Services",
    period: "2022 - 2023",
    location: "Dallas, TX",
  },
  {
    role: "Satellite Network Engineer",
    company: "United States Marine Corps",
    period: "2017 - 2022",
    location: "United States, Japan, South Korea",
  },
];

// Page titles live in @/lib/titles, and the rest of the head (descriptions, share
// tags, structured data) in @/lib/head.
export const SITE_META = {
  canonicalUrl: "https://www.mikeread.us/",
  fullName: "Michael Read",
  initials: "MR",
  role: EXPERIENCES[0].role,
  location: "Dallas, TX",
  availability: "Open to remote, hybrid, and cleared opportunities",
  summary:
    "I secure cloud systems, and I find vulnerabilities in open-source software such as Apache Tomcat, Kafka and Netty.",
  social: {
    github: "https://github.com/Michael-JRead",
    linkedin: "https://www.linkedin.com/in/michael-j-read99/",
    hackthebox: "https://app.hackthebox.com/users/1704613",
  },
} as const;

// NavItem.href starting with "#" is a same-page anchor (scrolls on home,
// jumps home + scrolls elsewhere). Starting with "/" is a route.
export const NAV_ITEMS: NavItem[] = [
  { label: "Experience", href: "#experience" },
  { label: "Education", href: "#education" },
  { label: "Projects", href: "#portfolio" },
  { label: "Offensive Security", href: "/offensive-security" },
  { label: "Hack The Box", href: "/hackthebox" },
  { label: "Blog", href: "/blog" },
  { label: "Certifications", href: "#certifications" },
  { label: "Contact", href: "#contact" },
];

export const HERO_STATS = [
  { value: "9 Years", label: "Cybersecurity and network engineering" },
  { value: "Secret", label: "Active security clearance" },
];

export const EDUCATION: EducationItem[] = [
  {
    degree: "Master of Science, Information Security Engineering",
    institution: "SANS Technology Institute",
    period: "Expected May 2027",
    details: [
      "Graduate-level focus on applied information security engineering and defensive operations.",
      "Advanced coursework in secure system design, threat modeling, and security operations.",
    ],
  },
  {
    degree: "Graduate Certificate, Penetration Testing and Ethical Hacking",
    institution: "SANS Technology Institute",
    period: "Mar 2025",
    details: [
      "Specialized training in offensive testing methods and adversarial security techniques.",
      "Hands-on labs covering web application testing, network penetration testing, and exploitation techniques.",
    ],
  },
  {
    degree: "Master of Science, Cybersecurity Technology",
    institution: "University of Maryland",
    period: "May 2023",
    details: [
      "Graduated Summa Cum Laude.",
      "Advanced coursework in cryptography, secure systems design, and security management.",
    ],
  },
  {
    degree: "Bachelor of Science, Cybersecurity and Networking",
    institution: "University of Maryland",
    period: "Dec 2021",
    details: [
      "Graduated Magna Cum Laude.",
      "Foundational coursework in network security, system administration, and security principles.",
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    title: "SecretHound",
    version: "v2.0",
    tagline: "Hunt · Collect · Organize",
    logo: "/assets/secrethound.png",
    summary:
      "A pure-Python, zero-dependency, fully offline analyzer that reads the loot you already hold — dumps, potfiles, configs, and other tools' output — and points you at the credentials, hashes, tickets, and key material hiding inside.",
    description:
      "The tool points; you act. SecretHound reads only local files and never opens a socket — no scanning, no exploitation, no DNS — so it stays on the right side of the OSCP+ exam rules. Read the ranked ATTACK PATH panel first: the BEST NEXT ACTION is your move.",
    stats: [
      { value: "300+", label: "Tuned detectors" },
      { value: "0", label: "Runtime deps" },
      { value: "5", label: "Output formats" },
      { value: "100%", label: "Offline" },
    ],
    highlights: [
      {
        title: "AD / Kerberos / ADCS surface",
        detail:
          "300+ tuned detectors — mimikatz, Rubeus, Certipy, NetExec, SharpDPAPI, BloodHound and dozens more.",
      },
      {
        title: "Correlation engine",
        detail:
          "Chains BloodHound, Certipy, potfiles, nmap and enum4linux-ng output into one ranked attack path.",
      },
      {
        title: "Loot-typed parsers",
        detail:
          ".kdbx, .pfx, .kirbi, .ccache, lsass dumps, ESEDB and PCAP — read directly and ranked by severity.",
      },
      {
        title: "OSCP+ compliance, air-gapped",
        detail:
          "Every suggested step is vetted exam-legal; lab-only spoofing (Responder / relay) is flagged and excluded.",
      },
    ],
    tags: ["Python", "Zero-dependency", "Active Directory", "OSCP+", "Credential Analysis", "Offline / Air-gapped", "CLI"],
    githubUrl: "https://github.com/Michael-JRead/Secrethound",
    impact:
      "Turns scattered engagement loot into a single ranked attack path in one offline pass — surfacing the highest-value next move without exposing sensitive data to the network.",
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  // ISACA
  { name: "Certified Information Security Manager", shortName: "CISM", issuer: "ISACA", year: "Active", status: "Active", category: "Management", badgeSrc: "/assets/certs/cism.png" },

  // ISC2
  { name: "Certified Information Systems Security Professional", shortName: "CISSP", issuer: "ISC2", year: "Active", status: "Active", category: "Professional", badgeSrc: "/assets/certs/cissp.png" },
  { name: "Certified Cloud Security Professional", shortName: "CCSP", issuer: "ISC2", year: "Active", status: "Active", category: "Cloud", badgeSrc: "/assets/certs/ccsp.png" },

  // GIAC (SANS)
  { name: "GIAC Strategic Planning, Policy, and Leadership", shortName: "GSTRT", issuer: "GIAC", year: "Active", status: "Active", category: "Management", badgeSrc: "/assets/certs/gstrt.png" },
  { name: "GIAC Defensible Security Architect", shortName: "GDSA", issuer: "GIAC", year: "Active", status: "Active", category: "Professional", badgeSrc: "/assets/certs/gdsa.png" },
  { name: "GIAC Certified Incident Handler", shortName: "GCIH", issuer: "GIAC", year: "Active", status: "Active", category: "Incident Response", badgeSrc: "/assets/certs/gcih.png" },
  { name: "GIAC Certified Intrusion Analyst", shortName: "GCIA", issuer: "GIAC", year: "Active", status: "Active", category: "Incident Response", badgeSrc: "/assets/certs/gcia.png" },
  { name: "GIAC Penetration Tester", shortName: "GPEN", issuer: "GIAC", year: "Active", status: "Active", category: "Offensive", badgeSrc: "/assets/certs/gpen.png" },
  { name: "GIAC Cloud Penetration Tester", shortName: "GCPN", issuer: "GIAC", year: "Active", status: "Active", category: "Cloud", badgeSrc: "/assets/certs/gcpn.png" },
  { name: "GIAC Web Application Penetration Tester", shortName: "GWAPT", issuer: "GIAC", year: "Active", status: "Active", category: "Offensive", badgeSrc: "/assets/certs/gwapt.png" },
  { name: "GIAC Security Essentials", shortName: "GSEC", issuer: "GIAC", year: "Active", status: "Active", category: "Fundamentals", badgeSrc: "/assets/certs/gsec.png" },

  // AWS
  { name: "AWS Certified Solutions Architect - Professional", shortName: "Solutions Architect Pro", issuer: "AWS", year: "Active", status: "Active", category: "Cloud", badgeSrc: "/assets/certs/aws-sap.png" },
  { name: "AWS Certified Advanced Networking - Specialty", shortName: "Advanced Networking", issuer: "AWS", year: "Active", status: "Active", category: "Cloud", badgeSrc: "/assets/certs/aws-ans.png" },
  { name: "AWS Certified Security - Specialty", shortName: "Security Specialty", issuer: "AWS", year: "Active", status: "Active", category: "Cloud", badgeSrc: "/assets/certs/aws-scs.png" },

  // CompTIA
  { name: "CompTIA SecurityX (formerly CASP+)", shortName: "SecurityX", issuer: "CompTIA", year: "Active", status: "Active", category: "Professional", badgeSrc: "/assets/certs/comptia-casp.png" },
  { name: "CompTIA Cybersecurity Analyst", shortName: "CySA+", issuer: "CompTIA", year: "Active", status: "Active", category: "Professional", badgeSrc: "/assets/certs/comptia-cysa.png" },
  { name: "CompTIA Security+", shortName: "Security+", issuer: "CompTIA", year: "Active", status: "Active", category: "Fundamentals", badgeSrc: "/assets/certs/comptia-security.png" },
  { name: "CompTIA Network+", shortName: "Network+", issuer: "CompTIA", year: "Active", status: "Active", category: "Fundamentals", badgeSrc: "/assets/certs/comptia-network.png" },
  { name: "CompTIA Linux+", shortName: "Linux+", issuer: "CompTIA", year: "Active", status: "Active", category: "Fundamentals", badgeSrc: "/assets/certs/comptia-linux.png" },
];
