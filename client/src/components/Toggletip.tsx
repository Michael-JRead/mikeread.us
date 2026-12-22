import { useEffect, useId, useRef, useState } from "react";

/**
 * A word that explains itself. Its text shows on a click, on focus and under the
 * pointer (the last two are in the stylesheet). Escape hides it however it was
 * shown, until the pointer or the focus has left; so does a click elsewhere.
 */
export default function Toggletip({
  word,
  text,
}: {
  word: string;
  text: string;
}) {
  const id = useId();
  const tip = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<"rest" | "open" | "shut">("rest");

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!tip.current!.contains(event.target as Node)) setState("rest");
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const shown = tip.current!.matches(":hover, :focus-within");
      setState(shown ? "shut" : "rest");
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <span
      ref={tip}
      className={state === "rest" ? "tip" : `tip ${state}`}
      onBlur={() => setState("rest")}
      onPointerLeave={() => setState(s => (s === "shut" ? "rest" : s))}
    >
      <button
        type="button"
        aria-describedby={id}
        aria-expanded={state === "open"}
        onClick={() => setState(s => (s === "open" ? "rest" : "open"))}
      >
        {word}
      </button>
      <span role="tooltip" id={id}>
        {text}
      </span>
    </span>
  );
}
