import { Link } from "wouter";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import NewTabNote from "@/components/NewTabNote";
import SkipLink from "@/components/SkipLink";
import { CASE_STUDIES, type CaseStudyItem } from "@/data/caseStudies";
import { TITLES, useDocumentTitle } from "@/lib/titles";

/** Categories in the order they first appear in the data. */
const GROUPS = CASE_STUDIES.reduce((groups, study) => {
  groups.set(study.category, [...(groups.get(study.category) ?? []), study]);
  return groups;
}, new Map<string, CaseStudyItem[]>());

export default function CaseStudies() {
  useDocumentTitle(TITLES.caseStudies);

  return (
    <div className="page-gradient min-h-screen flex flex-col">
      <SkipLink />
      <div className="site-grid" aria-hidden="true" />
      <div className="site-grain" aria-hidden="true" />
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 focus:outline-none"
      >
        <div className="container mx-auto px-4 pt-14 pb-20">
          <div className="max-w-4xl mx-auto">
            <Link
              href="/#education"
              className="text-sm text-slate-300 underline decoration-slate-600 underline-offset-4 hover:text-white"
            >
              Back to education
            </Link>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-white">
              Case Studies
            </h1>
            <p className="mt-3 text-gray-300">
              Reports, policies and architecture presentations.
            </p>

            {[...GROUPS].map(([category, studies]) => (
              <section key={category} className="mt-10">
                <h2 className="text-lg font-semibold text-white">{category}</h2>
                <ul className="mt-2 divide-y divide-slate-800 border-y border-slate-800">
                  {studies.map(study => (
                    <li
                      key={study.url}
                      className="py-3 sm:grid sm:grid-cols-[minmax(0,1fr)_7rem] sm:gap-6"
                    >
                      <div>
                        <a
                          href={study.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-red-300 underline decoration-red-500/40 underline-offset-4 hover:text-red-200"
                        >
                          {study.title}
                          <NewTabNote />
                        </a>
                        {study.description && (
                          <p className="mt-1 text-sm leading-relaxed text-gray-400">
                            {study.description}
                          </p>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-gray-400 sm:mt-0 sm:text-right">
                        {study.format}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
