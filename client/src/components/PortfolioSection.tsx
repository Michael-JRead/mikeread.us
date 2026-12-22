import { PROJECTS, SITE_META } from "@/data/siteContent";
import { Boxes, Github, ShieldCheck, Zap } from "lucide-react";
import SectionHeader from "./SectionHeader";

export default function PortfolioSection() {
  return (
    <section id="portfolio" className="py-20 relative scroll-mt-16">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <SectionHeader index="03" eyebrow="build" title="Featured Projects">
            A security tool I built.
          </SectionHeader>

          {/* Authored tools */}
          {PROJECTS.map((project) => (
            <article
              key={project.title}
              className="group relative overflow-hidden rounded-xl border border-red-500/30 bg-slate-900/40 p-6 md:p-8 backdrop-blur-sm transition-all duration-300 hover:border-red-500/60 hover:bg-slate-900/60 hover:shadow-[0_0_28px_rgba(239,68,68,0.12)]"
            >
              <div className="pointer-events-none absolute top-0 right-0 h-40 w-40 -mr-20 -mt-20 rounded-full bg-gradient-to-br from-red-500 to-red-700 opacity-0 blur-3xl transition-opacity duration-300 group-hover:opacity-20" />
              <div className="relative">
                <div className="flex flex-col sm:flex-row sm:items-start gap-5">
                  {project.logo ? (
                    <div className="h-20 w-20 md:h-24 md:w-24 shrink-0 overflow-hidden rounded-2xl border border-red-500/30 bg-black shadow-lg shadow-red-900/30">
                      <img
                        src={project.logo}
                        alt={`${project.title} logo`}
                        width={640}
                        height={640}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-red-800 shadow-lg shadow-red-900/40">
                      <Boxes size={26} className="text-white" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-2xl font-bold text-white transition-colors group-hover:text-red-400">
                        {project.title}
                      </h3>
                      {project.version && (
                        <span className="inline-flex items-center rounded-md border border-red-500/40 bg-red-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-red-200">
                          {project.version}
                        </span>
                      )}
                      <span className="inline-flex items-center rounded-md border border-red-500/30 bg-red-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-red-300">
                        Authored
                      </span>
                    </div>
                    {project.tagline && (
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.2em] text-red-300/80">
                        {project.tagline}
                      </p>
                    )}
                    <p className="mt-2.5 text-gray-400 leading-relaxed">{project.summary}</p>
                  </div>
                </div>

                {project.stats && (
                  <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {project.stats.map((s) => (
                      <div
                        key={s.label}
                        className="rounded-lg border border-red-500/20 bg-slate-950/50 px-4 py-3 text-center"
                      >
                        <div className="text-2xl font-bold text-red-400">{s.value}</div>
                        <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                          {s.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <p className="mt-6 text-gray-300 leading-relaxed">{project.description}</p>

                {project.highlights && (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {project.highlights.map((h) => (
                      <div
                        key={h.title}
                        className="flex gap-3 rounded-lg border border-slate-700/50 bg-slate-950/40 p-4"
                      >
                        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-red-400" aria-hidden="true" />
                        <div>
                          <h4 className="text-sm font-semibold text-white leading-snug">{h.title}</h4>
                          <p className="mt-1 text-[13px] leading-relaxed text-slate-400">{h.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-6 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-red-500/20 bg-red-400/10 px-3 py-1 text-xs font-medium text-red-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {project.impact && (
                  <div className="glass-readable-panel mt-5 flex gap-3 rounded-lg p-4">
                    <Zap size={18} className="mt-0.5 flex-shrink-0 text-red-400" aria-hidden="true" />
                    <p className="text-sm leading-relaxed text-red-100">{project.impact}</p>
                  </div>
                )}

                {project.githubUrl && (
                  <div className="mt-6">
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-slate-800 px-4 py-2 text-sm font-medium text-red-300 transition-all hover:border-red-500/60 hover:bg-slate-700"
                    >
                      <Github size={16} />
                      View on GitHub
                    </a>
                  </div>
                )}
              </div>
            </article>
          ))}

          {/* CTA */}
          <div className="mt-16 p-8 bg-gradient-to-r from-slate-800 to-slate-900 rounded-lg border border-red-400 border-opacity-50 hover:border-opacity-70 transition-all duration-300 text-center backdrop-blur-sm">
            <h3 className="text-2xl font-bold text-white mb-4">Want to see more?</h3>
            <p className="text-gray-400 mb-6">
              Explore my GitHub for additional security tools, automation scripts, and reference implementations.
            </p>
            <a
              href={SITE_META.social.github}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-readable-button inline-flex items-center gap-2 px-8 py-3 rounded-lg transition-all font-semibold hover:bg-red-500"
            >
              <Github size={20} />
              Visit GitHub Profile
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
