import { Suspense, use } from "react";
import ErrorBoundary from "@/components/ErrorBoundary";
import { useArrival } from "@/lib/arrival";
import { pageFor, type LoadedPage } from "@/routes";

function CurrentPage({ page }: { page: LoadedPage }) {
  const Page = page.Page ?? use(page.ready);
  useArrival();
  return <Page path={page.path} params={page.params} />;
}

/** One page of the site. A link to another one loads that page's own HTML. */
export default function App({ path }: { path: string }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<main style={{ minHeight: "100svh" }} />}>
        <CurrentPage page={pageFor(path)} />
      </Suspense>
    </ErrorBoundary>
  );
}
