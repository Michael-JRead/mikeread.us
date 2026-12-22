import type { ReactNode } from "react";
import Closing from "./Closing";
import Footer from "./Footer";
import Header from "./Header";
import SkipLink from "./SkipLink";

/** What every page has around its own sections. */
export default function Page({
  current,
  className,
  closing = true,
  children,
}: {
  /** The header item this page belongs to, by its address; "/" is the home page. */
  current?: string;
  /** For <main>. */
  className?: string;
  closing?: boolean;
  children: ReactNode;
}) {
  return (
    <>
      <SkipLink />
      <Header current={current} />
      <main id="main-content" tabIndex={-1} className={className}>
        {children}
        {/* Only the home page has /#contact; a write-up can have a section of that name. */}
        {closing && <Closing id={current === "/" ? "contact" : undefined} />}
      </main>
      <Footer />
    </>
  );
}
