import { SITE_META } from "@/data/siteContent";
import { Github, Linkedin } from "lucide-react";
import NewTabNote from "./NewTabNote";
import SectionHeader from "./SectionHeader";

export default function ContactSection() {
  return (
    <section id="contact" className="py-20 relative scroll-mt-16">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <SectionHeader index="06" eyebrow="contact" title="Get in touch">
            <p>
              Hiring for security engineering or architecture, or have a
              question about a CVE? Message me on LinkedIn.
            </p>
            <p className="mt-3">{SITE_META.availability}.</p>
          </SectionHeader>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href={SITE_META.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-500 transition-colors"
            >
              <Linkedin size={18} aria-hidden="true" />
              Message me on LinkedIn
              <NewTabNote />
            </a>
            <a
              href={SITE_META.social.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-red-500/40 text-red-300 font-semibold hover:text-white hover:border-red-400 transition-colors"
            >
              <Github size={18} aria-hidden="true" />
              GitHub
              <NewTabNote />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
