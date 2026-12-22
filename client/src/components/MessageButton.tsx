import { SITE_META } from "@/data/siteContent";
import NewTabNote from "./NewTabNote";

/** The one call to action. `className` adds a look (btn--white on red) or a place. */
export default function MessageButton({
  id,
  className = "",
}: {
  id?: string;
  className?: string;
}) {
  return (
    <a
      id={id}
      className={`btn ${className}`.trim()}
      href={SITE_META.social.linkedin}
      target="_blank"
      rel="noopener"
    >
      Message me on LinkedIn
      <NewTabNote />
    </a>
  );
}
