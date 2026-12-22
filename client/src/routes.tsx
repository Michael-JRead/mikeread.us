// The route table. Every page is a separate chunk. A page renders in one go once
// its chunk and its data are loaded, which is what lets the build prerender it
// and the browser hydrate it (see main.tsx and entry-server.tsx).

import type { ComponentType } from "react";
import { loadWalkthrough } from "@/data/walkthroughs/loaders";

export type RouteParams = Record<string, string>;
export interface PageProps {
  params: RouteParams;
}

export interface RouteDef {
  /** Segments starting with ":" are passed to the page as params. */
  path: string;
  /** Loads the page's component. */
  load: () => Promise<{ default: ComponentType<PageProps> }>;
  /** Loads anything else the page reads while rendering. */
  preload?: (params: RouteParams) => Promise<unknown>;
  /** The query parameters the page's first render depends on: its filters. */
  query?: string[];
}

export const ROUTES: RouteDef[] = [
  { path: "/", load: () => import("./pages/Home") },
  {
    path: "/offensive-security",
    load: () => import("./pages/OffensiveSecurity"),
    query: ["sev", "vendor", "q", "sort"],
  },
  {
    path: "/hackthebox",
    load: () => import("./pages/HackTheBox"),
    query: ["diff", "os", "q", "sort"],
  },
  {
    path: "/hackthebox/walkthroughs/:slug",
    load: () => import("./pages/WalkthroughPage"),
    preload: ({ slug }) => loadWalkthrough(slug),
  },
  { path: "/case-studies", load: () => import("./pages/CaseStudies") },
  { path: "/blog", load: () => import("./pages/Blog") },
  { path: "/blog/:slug", load: () => import("./pages/BlogPost") },
];

/** Used for every path no route matches. GitHub Pages serves it as 404.html. */
export const NOT_FOUND: RouteDef = {
  path: "/404",
  load: () => import("./pages/NotFound"),
};

/**
 * The path as the route table has it. GitHub Pages serves each page as a folder,
 * so the same page also answers with a trailing slash and as /index.html.
 */
export function normalizePath(pathname: string): string {
  return pathname.replace(/\/+(index\.html)?$/, "") || "/";
}

function matchPath(pattern: string, path: string): RouteParams | null {
  const want = pattern.split("/");
  const have = path.split("/");
  if (want.length !== have.length) return null;
  const params: RouteParams = {};
  for (let i = 0; i < want.length; i++) {
    if (want[i].startsWith(":")) {
      if (!have[i]) return null;
      params[want[i].slice(1)] = have[i];
    } else if (want[i] !== have[i].toLowerCase()) {
      return null;
    }
  }
  return params;
}

export interface LoadedPage {
  path: string;
  params: RouteParams;
  query: string[];
  /** Set once `ready` resolves, so a loaded page renders without suspending. */
  Page?: ComponentType<PageProps>;
  ready: Promise<ComponentType<PageProps>>;
}

const pages = new Map<string, LoadedPage>();

/**
 * For a link followed inside the app whose page did not load, most often because
 * a newer deploy has replaced its script. Every page also exists as HTML, so ask
 * the server for it instead: the address bar already has the URL. This cannot
 * loop, because the page that comes back is a first page, and main.tsx leaves a
 * first page as it is when its script fails.
 */
function loadFromServer(path: string): Promise<never> {
  pages.delete(path); // If the visitor has gone elsewhere, try again next time.
  if (normalizePath(location.pathname) === path) location.reload();
  return new Promise(() => {});
}

/** Starts loading the page for a path, or returns the one already loading or loaded. */
export function pageFor(pathname: string): LoadedPage {
  const path = normalizePath(pathname);
  const known = pages.get(path);
  if (known) return known;

  let route = NOT_FOUND;
  let params: RouteParams = {};
  for (const candidate of ROUTES) {
    const match = matchPath(candidate.path, path);
    if (match) {
      route = candidate;
      params = match;
      break;
    }
  }
  const ready = Promise.all([route.load(), route.preload?.(params)]).then(
    ([module]) => (page.Page = module.default)
  );
  const isFirst = pages.size === 0;
  const page: LoadedPage = {
    path,
    params,
    query: route.query ?? [],
    ready:
      isFirst || import.meta.env.SSR
        ? ready
        : ready.catch(() => loadFromServer(path)),
  };
  pages.set(path, page);
  return page;
}
