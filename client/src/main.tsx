import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import { pageFor } from "./routes";
import { setUpTransitions } from "./lib/transition";
import "./styles/index.css";

setUpTransitions();

// Not "root": most write-ups have a section with that id. The underscore keeps the
// name apart from every section and heading id.
const root = document.getElementById("app_root")!;
const page = pageFor(location.pathname);
const params = new URLSearchParams(location.search);

// The build writes each page's HTML into #app_root and names its path in data-path.
// React can take that HTML over only when it is exactly what the first render
// would produce: the same page, with none of its filters in the query string.
// Anything else (dev, 404.html standing in for another URL, a filtered link) is
// rendered from scratch.
const hydrate =
  root.dataset.path === page.path && !page.query.some(key => params.has(key));

const start = () =>
  hydrate
    ? hydrateRoot(root, <App path={page.path} />)
    : createRoot(root).render(<App path={page.path} />);

page.ready.then(start, () => {
  // The page's code did not load. Its HTML is still readable, so leave it alone;
  // without any, let the error boundary offer a reload.
  if (!root.hasChildNodes()) start();
});
