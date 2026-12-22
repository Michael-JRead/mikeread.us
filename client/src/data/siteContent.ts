export interface NavItem {
  label: string;
  href: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  /** What the career line prints when the full name is long. */
  short?: string;
  period: string;
  location: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  /** "summa cum laude" */
  honors?: string;
}

export interface CertificationItem {
  name: string;
  shortName: string;
  issuer: string;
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
    short: "SAIC",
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
  role: EXPERIENCES[0].role,
  availability: "Open to remote, hybrid and cleared roles",
  social: {
    github: "https://github.com/Michael-JRead",
    linkedin: "https://www.linkedin.com/in/michael-j-read99/",
    hackthebox: "https://app.hackthebox.com/users/1704613",
  },
} as const;

// The header's items, in order. Every address ends in a slash, or in one and a
// #section: that is how GitHub Pages serves the pages.
export const NAV_ITEMS: NavItem[] = [
  { label: "Research", href: "/offensive-security/" },
  { label: "Hack The Box", href: "/hackthebox/" },
  { label: "Experience", href: "/#experience" },
  { label: "Credentials", href: "/credentials/" },
  { label: "Blog", href: "/blog/" },
];

export const EDUCATION: EducationItem[] = [
  {
    degree: "Master of Science, Information Security Engineering",
    institution: "SANS Technology Institute",
    period: "Expected May 2027",
  },
  {
    degree: "Graduate Certificate, Penetration Testing and Ethical Hacking",
    institution: "SANS Technology Institute",
    period: "Mar 2025",
  },
  {
    degree: "Master of Science, Cybersecurity Technology",
    institution: "University of Maryland",
    period: "May 2023",
    honors: "summa cum laude",
  },
  {
    degree: "Bachelor of Science, Cybersecurity and Networking",
    institution: "University of Maryland",
    period: "Dec 2021",
    honors: "magna cum laude",
  },
];

// Certifications held today.
export const CERTIFICATIONS: CertificationItem[] = [
  // ISACA
  {
    name: "Certified Information Security Manager",
    shortName: "CISM",
    issuer: "ISACA",
  },

  // ISC2
  {
    name: "Certified Information Systems Security Professional",
    shortName: "CISSP",
    issuer: "ISC2",
  },
  {
    name: "Certified Cloud Security Professional",
    shortName: "CCSP",
    issuer: "ISC2",
  },

  // GIAC (SANS)
  {
    name: "GIAC Strategic Planning, Policy, and Leadership",
    shortName: "GSTRT",
    issuer: "GIAC",
  },
  {
    name: "GIAC Defensible Security Architect",
    shortName: "GDSA",
    issuer: "GIAC",
  },
  {
    name: "GIAC Certified Incident Handler",
    shortName: "GCIH",
    issuer: "GIAC",
  },
  {
    name: "GIAC Certified Intrusion Analyst",
    shortName: "GCIA",
    issuer: "GIAC",
  },
  { name: "GIAC Penetration Tester", shortName: "GPEN", issuer: "GIAC" },
  { name: "GIAC Cloud Penetration Tester", shortName: "GCPN", issuer: "GIAC" },
  {
    name: "GIAC Web Application Penetration Tester",
    shortName: "GWAPT",
    issuer: "GIAC",
  },
  { name: "GIAC Security Essentials", shortName: "GSEC", issuer: "GIAC" },

  // AWS
  {
    name: "AWS Certified Solutions Architect - Professional",
    shortName: "Solutions Architect Pro",
    issuer: "AWS",
  },
  {
    name: "AWS Certified Advanced Networking - Specialty",
    shortName: "Advanced Networking",
    issuer: "AWS",
  },
  {
    name: "AWS Certified Security - Specialty",
    shortName: "Security Specialty",
    issuer: "AWS",
  },

  // CompTIA
  {
    name: "CompTIA SecurityX (formerly CASP+)",
    shortName: "SecurityX",
    issuer: "CompTIA",
  },
  {
    name: "CompTIA Cybersecurity Analyst",
    shortName: "CySA+",
    issuer: "CompTIA",
  },
  { name: "CompTIA Security+", shortName: "Security+", issuer: "CompTIA" },
  { name: "CompTIA Network+", shortName: "Network+", issuer: "CompTIA" },
  { name: "CompTIA Linux+", shortName: "Linux+", issuer: "CompTIA" },
];
