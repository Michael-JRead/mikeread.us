import { useEffect, useRef } from "react";

/**
 * Keeps a list's filters and sort order in the address, so that a link or a
 * reload brings them back. Empty values are left out. routes.tsx has to list the
 * same parameters.
 */
export function useQueryString(
  params: Record<string, string>,
  filtered: boolean
) {
  const { q } = params;
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value)
  )
    .toString()
    .replace(/%2C/g, ",");
  /** The search as it was last written; null until the page has started. */
  const writtenQ = useRef<string | null>(null);

  useEffect(() => {
    const starting = writtenQ.current === null;
    const write = () => {
      writtenQ.current = q;
      const { pathname, search, hash } = location;
      // The #id of a row clears the filters that hide it when the page is opened,
      // so it goes as soon as the reader sets one.
      const next = `${pathname}${query && `?${query}`}${filtered && !starting ? "" : hash}`;
      if (next === pathname + search + hash) return;
      try {
        history.replaceState(history.state, "", next);
      } catch {
        // Too many changes in a short time. The list works without the address.
      }
    };
    // Typing waits for a pause: browsers limit how often the address may change.
    const typing = !starting && q !== "" && q !== writtenQ.current;
    if (!typing) return write();
    const timer = setTimeout(write, 250);
    return () => clearTimeout(timer);
  }, [query, q, filtered]);
}
