// From page to page. The cross-fade is a few rules in styles/10-modes.css; this
// lets the block that was pressed grow into the masthead of the page it opens.
//
// A link says which block that is: data-vt="" for the link itself, or
// data-vt="#id" for another element. The masthead has the same name, "head".

let named: HTMLElement[] = [];

function setName(element: HTMLElement, value: string) {
  element.style.setProperty("view-transition-name", value);
  named.push(element);
}

function clearNames() {
  for (const element of named)
    element.style.removeProperty("view-transition-name");
  named = [];
}

function nameBlock(event: MouseEvent) {
  clearNames();
  const link = (event.target as Element).closest<HTMLElement>("a[data-vt]");
  if (!link) return;
  const block = link.dataset.vt
    ? document.querySelector<HTMLElement>(link.dataset.vt)
    : link;
  if (!block) return;
  // One "head" per page: this page's own masthead gives the name up.
  const masthead = document.querySelector<HTMLElement>(".mast");
  if (masthead) setName(masthead, "none");
  setName(block, "head");
}

/**
 * A transition that the browser skips (a second click, a hidden tab) rejects its
 * promises. That is no error, so it stays out of the console.
 */
function ignoreSkipped(event: Event) {
  const { viewTransition } = event as Event & {
    viewTransition: ViewTransition | null;
  };
  viewTransition?.ready.catch(() => {});
  viewTransition?.finished.catch(() => {});
  viewTransition?.updateCallbackDone.catch(() => {});
}

/** Call once per page load. */
export function setUpTransitions() {
  // The same query as in the stylesheet: elsewhere pages simply change.
  if (!CSS.supports("interpolate-size", "allow-keywords")) return;
  addEventListener("click", nameBlock);
  addEventListener("pageshow", clearNames); // Back can restore this very page.
  addEventListener("pageswap", ignoreSkipped);
  addEventListener("pagereveal", ignoreSkipped);
}
