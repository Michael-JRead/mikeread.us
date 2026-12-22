import { Component, type ReactNode } from "react";

interface State {
  error: Error | null;
}

/** Shown in place of a page that threw while rendering, or never loaded. */
export default class ErrorBoundary extends Component<
  { children: ReactNode },
  State
> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <main id="main-content" tabIndex={-1}>
        <section className="lost on-dark" aria-labelledby="page-h">
          <div className="wrap grid">
            <div className="lost-say">
              <h1 id="page-h">Something went wrong.</h1>
              <p className="lost-path">
                An unexpected error interrupted this page. Reloading usually
                clears it — if it keeps happening, please let me know.
              </p>
              {import.meta.env.DEV && (
                <pre className="lost-path">{error.stack}</pre>
              )}
              <p className="lost-path">
                <button
                  type="button"
                  className="btn btn--white btn--plain"
                  onClick={() => window.location.reload()}
                >
                  Reload Page
                </button>
              </p>
            </div>
            <ul className="lost-links">
              <li>
                <a href="/">Home</a>
              </li>
            </ul>
          </div>
        </section>
      </main>
    );
  }
}
