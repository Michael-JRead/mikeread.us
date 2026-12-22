import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { SITE_META } from "@/data/siteContent";
import { SITE_NAV } from "@/lib/nav";
import MessageButton from "./MessageButton";

/**
 * `stuck`: the page has moved, so the header draws its lower edge. `hot`: its
 * button is red. On the home page that waits until the hero's own button
 * (#cta) has left the screen, so one red button is in view at a time.
 */
function useHeaderState(home: boolean) {
  const header = useRef<HTMLElement>(null);
  const mark = useRef<HTMLElement>(null);
  const [stuck, setStuck] = useState(false);
  const [hot, setHot] = useState(!home);

  useEffect(() => {
    // Of several entries at once, the last is how things stand.
    const top = new IntersectionObserver(entries =>
      setStuck(!entries.at(-1)!.isIntersecting)
    );
    top.observe(mark.current!);
    const cta = home && document.getElementById("cta");
    if (!cta) return () => top.disconnect();
    const button = new IntersectionObserver(
      entries => setHot(!entries.at(-1)!.isIntersecting),
      { rootMargin: `-${header.current!.offsetHeight}px 0px 0px` }
    );
    button.observe(cta);
    return () => {
      top.disconnect();
      button.disconnect();
    };
  }, [home]);

  // The row takes a second line when the reader's own text spacing needs it
  // (4-shell.css). What sticks or scrolls to under the header has to know. In
  // every other case --top-h stays as the stylesheet has it: writing it makes the
  // browser work out the style of the whole page again.
  useEffect(() => {
    const element = header.current!;
    const { style } = document.documentElement;
    const measure = () => {
      const { height } = element.getBoundingClientRect();
      const row = getComputedStyle(element.firstElementChild!);
      // 0 on a phone, where the row cannot wrap.
      const oneLine = parseFloat(row.minHeight);
      if (oneLine && height > oneLine + 1)
        style.setProperty("--top-h", `${height}px`);
      else style.removeProperty("--top-h");
    };
    measure();
    const size = new ResizeObserver(measure);
    size.observe(element);
    return () => size.disconnect();
  }, []);

  return { header, mark, stuck, hot };
}

/**
 * The phone menu is a <details>, so it opens without this. Added here: Escape, a
 * tap outside and a tap on a link close it, and the page behind it is out of
 * reach and does not scroll.
 */
function PhoneMenu({ children }: { children: ReactNode }) {
  const menu = useRef<HTMLDetailsElement>(null);
  // Not known until the script runs: it can be open by then.
  const [open, setOpen] = useState<boolean>();
  const close = () => {
    menu.current!.open = false;
    setOpen(false);
  };

  useEffect(() => {
    setOpen(menu.current!.open);
    const onClick = ({ target }: MouseEvent) => {
      const element = target as Element;
      // The shade over the page belongs to the <details> element itself.
      const inside = element.closest("summary, .menu-panel");
      if (menu.current!.open && (!inside || element.closest("a"))) close();
    };
    const onKey = ({ key }: KeyboardEvent) => {
      if (key !== "Escape" || !menu.current!.open) return;
      close();
      menu.current!.querySelector("summary")!.focus({ preventScroll: true });
    };
    // The two widths at which the full header takes over (4-shell.css).
    const wide = ["(min-width: 62rem)", "(min-width: 70rem)"].map(q =>
      matchMedia(q)
    );
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    wide.forEach(q => q.addEventListener("change", close));
    addEventListener("pagehide", close); // Back must not bring back a locked page.
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
      wide.forEach(q => q.removeEventListener("change", close));
      removeEventListener("pagehide", close);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const behind = document.querySelectorAll<HTMLElement>("main, footer");
    const { style } = document.documentElement;
    behind.forEach(element => (element.inert = true));
    style.overflow = "hidden";
    return () => {
      behind.forEach(element => (element.inert = false));
      style.overflow = "";
    };
  }, [open]);

  return (
    <details
      className="menu"
      ref={menu}
      onToggle={event => setOpen(event.currentTarget.open)}
    >
      <summary aria-label="Menu" aria-expanded={open}>
        <i />
        <i />
      </summary>
      <nav className="menu-panel on-dark" aria-label="Menu">
        {children}
        <MessageButton />
      </nav>
    </details>
  );
}

export default function Header({ current }: { current?: string }) {
  const home = current === "/";
  const { header, mark, stuck, hot } = useHeaderState(home);
  const links = SITE_NAV.map(({ label, href }) => (
    <a
      key={href}
      // On the home page its sections are #links, so a click glides there.
      href={home && href.startsWith("/#") ? href.slice(1) : href}
      aria-current={href === current ? "page" : undefined}
    >
      {label}
    </a>
  ));

  return (
    <>
      <i className="top-mark" ref={mark} aria-hidden="true" />
      <header
        ref={header}
        className={[
          "top",
          hot && "hot",
          stuck && "stuck",
          links.length > 4 && "top--5",
        ]
          .filter(Boolean)
          .join(" ")}
        data-site-header
      >
        <div className="wrap">
          <a className="logo" href="/" aria-current={home ? "page" : undefined}>
            {SITE_META.fullName}
          </a>
          <nav className="nav" aria-label="Main">
            {links}
          </nav>
          <MessageButton className="btn--line top-cta" />
          <PhoneMenu>{links}</PhoneMenu>
        </div>
      </header>
    </>
  );
}
