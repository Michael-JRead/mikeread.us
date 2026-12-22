// The arrows and the two small pictures that tiles and cards share.

import type { CSSProperties } from "react";

function Arrow({ path }: { path: string }) {
  return (
    <svg className="arr" viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} fill="none" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}
/** To another page of the site. */
export const ArrowGo = () => <Arrow path="M3 12h17M12 4l8 8-8 8" />;
/** Off the site. */
export const ArrowOut = () => <Arrow path="M5 19 19 5M8 5h11v11" />;
/** To an earlier page. */
export const ArrowBack = () => <Arrow path="M21 12H4M12 4l-8 8 8 8" />;

/** The three steps of a hacking lab. */
export function StepsPicture() {
  return (
    <span className="tile-pic steps" aria-hidden="true">
      <b>Get in</b>
      <b>User</b>
      <b>Full control</b>
    </span>
  );
}

/** A file with one line found in it. The numbers are the other lines' lengths in %. */
export function FilePicture({
  before,
  after,
}: {
  before: number[];
  after: number[];
}) {
  const line = (length: number) => (
    <i key={length} style={{ "--w": `${length}%` } as CSSProperties} />
  );
  return (
    <span className="tile-pic file" aria-hidden="true">
      {before.map(line)}
      <b>password = ••••••••</b>
      {after.map(line)}
    </span>
  );
}
