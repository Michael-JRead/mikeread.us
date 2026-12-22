// Page titles, shared by the prerendered <title> and share tags (@/lib/head) and
// by the pages themselves, so a title never changes once a page has loaded.

import { useEffect } from "react";
import { SITE_META } from "@/data/siteContent";

const NAME = SITE_META.fullName;

export const TITLES = {
  home: `${NAME} | ${SITE_META.role}`,
  offensiveSecurity: `Offensive Security: Published CVEs | ${NAME}`,
  hackTheBox: `Hack The Box Write-ups | ${NAME}`,
  credentials: `Credentials | ${NAME}`,
  caseStudies: `Case Studies | ${NAME}`,
  blog: `Blog | ${NAME}`,
  notFound: `Page not found | ${NAME}`,
};

export const walkthroughTitle = (w: {
  name: string;
  difficulty: string;
  os: string;
}) => `${w.name} — HTB ${w.difficulty} ${w.os} Walkthrough | ${NAME}`;

export const postTitle = (post: { title: string }) => `${post.title} | ${NAME}`;

/** The title asked for by the page last rendered on the server (build only). */
export let renderedTitle = "";

/** Sets the document title, for a page that was not prerendered. */
export function useDocumentTitle(title: string) {
  if (import.meta.env.SSR) renderedTitle = title;
  useEffect(() => {
    document.title = title;
  }, [title]);
}
