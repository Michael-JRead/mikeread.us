import { Suspense, use } from "react";
import { Router, useLocation } from "wouter";
import ErrorBoundary from "@/components/ErrorBoundary";
import { useArrival } from "@/lib/arrival";
import { normalizePath, pageFor } from "@/routes";

function CurrentPage({ path }: { path: string }) {
  const page = pageFor(path);
  const Page = page.Page ?? use(page.ready);
  useArrival(path);
  return <Page key={path} params={page.params} />;
}

function Routed() {
  const [location] = useLocation();
  const path = normalizePath(location);
  return (
    <ErrorBoundary resetKey={path}>
      <Suspense
        fallback={
          <div className="page-gradient min-h-screen" aria-hidden="true" />
        }
      >
        <CurrentPage path={path} />
      </Suspense>
    </ErrorBoundary>
  );
}

/** `ssrPath` is the page to render when there is no browser location. */
export default function App({ ssrPath }: { ssrPath?: string }) {
  return (
    <Router ssrPath={ssrPath}>
      <Routed />
    </Router>
  );
}
