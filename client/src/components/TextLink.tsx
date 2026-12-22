import NewTabNote from "./NewTabNote";

/**
 * A bold underlined link with an arrow. The arrow is drawn after the last word,
 * and that word has its own element so the two never part at the end of a line.
 * Off the site it opens a new tab; `back` puts a ← in front instead.
 */
export default function TextLink({
  href,
  children: text,
  back = false,
  vt,
}: {
  href: string;
  children: string;
  back?: boolean;
  /** The block that grows into the next page: see lib/transition.ts. */
  vt?: string;
}) {
  if (back)
    return (
      <a className="link link--back" href={href}>
        {text}
      </a>
    );
  const last = text.lastIndexOf(" ") + 1;
  const outward = /^https?:/.test(href);
  return (
    <a
      className="link"
      href={href}
      target={outward ? "_blank" : undefined}
      rel={outward ? "noopener" : undefined}
      data-vt={vt}
    >
      {text.slice(0, last)}
      <span>{text.slice(last)}</span>
      {outward && <NewTabNote />}
    </a>
  );
}
