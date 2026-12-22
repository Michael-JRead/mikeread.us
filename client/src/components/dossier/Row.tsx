import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { Dispatch, ReactNode } from "react";
import type { RowAction } from "./listState";

/**
 * What a row opens to. It is always in the page: closed, it is
 * hidden="until-found", so the browser's own search can look inside and open it.
 */
function Panel({
  id,
  open,
  onFound,
  children,
}: {
  id: string;
  open: boolean;
  onFound: () => void;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  // React knows `hidden` only as on or off. It gets the first value and no other,
  // which leaves the attribute to the effect.
  const [hidden] = useState(!open);
  useLayoutEffect(() => {
    if (open) panel.current!.removeAttribute("hidden");
    else panel.current!.setAttribute("hidden", "until-found");
  }, [open]);

  const found = useEffectEvent(onFound);
  useEffect(() => {
    const element = panel.current!;
    element.addEventListener("beforematch", found);
    return () => element.removeEventListener("beforematch", found);
  }, []);

  return (
    <div className="idx-detail" id={id} ref={panel} hidden={hidden}>
      <div>{children}</div>
    </div>
  );
}

export interface RowState {
  open: boolean;
  /** A #link just led here. */
  arriving: boolean;
  dispatch: Dispatch<RowAction>;
}

/** One row of a list: a name, what it is about, facts, and what it opens to. */
export default function Row({
  row,
  id,
  open,
  arriving,
  dispatch,
  name,
  title,
  titleClass = "idx-ttl",
  facts,
  more,
}: RowState & {
  /** The row's key in the list's state. */
  row: string;
  id?: string;
  name: ReactNode;
  title: ReactNode;
  titleClass?: string;
  facts: ReactNode;
  more?: {
    /** The words on the button, and what a screen reader says instead. */
    button: ReactNode;
    label?: string;
    panel: ReactNode;
  };
}) {
  const panelId = `more-${row}`;
  const toggle = () => dispatch({ type: "toggleRow", row });
  return (
    <li
      id={id}
      className={[
        "idx-row",
        more && "has-more",
        open && "is-open",
        arriving && "arrive",
      ]
        .filter(Boolean)
        .join(" ")}
      onBlur={event => {
        if (arriving && !event.currentTarget.contains(event.relatedTarget))
          dispatch({ type: "clearArrival" });
      }}
    >
      <div className="idx-in">
        {name}
        <p
          className={titleClass}
          onClick={() => {
            const selecting = String(getSelection()) !== "";
            if (more && !selecting) toggle();
          }}
        >
          {title}
        </p>
        {facts}
        {more && (
          <button
            type="button"
            className="idx-more"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={more.label}
            onClick={toggle}
          >
            {more.button}
          </button>
        )}
      </div>
      {more && (
        <Panel
          id={panelId}
          open={open}
          onFound={() => dispatch({ type: "openRow", row })}
        >
          {more.panel}
        </Panel>
      )}
    </li>
  );
}
