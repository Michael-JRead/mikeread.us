import { useEffect, useId, useState } from "react";

const STATES = {
  rest: { button: "Copy", spoken: "", ms: 0 },
  copied: { button: "Copied", spoken: "Copied", ms: 1600 },
  blocked: {
    button: "Select and copy",
    spoken: "Copying is blocked here. Select the text and copy it.",
    ms: 4000,
  },
};

/** Copies text, and says for a moment whether that worked. */
function useCopy(text: string) {
  const [state, setState] = useState<keyof typeof STATES>("rest");
  useEffect(() => {
    if (state === "rest") return;
    const timer = setTimeout(() => setState("rest"), STATES[state].ms);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("blocked");
    }
  };
  return { copy, copied: state === "copied", ...STATES[state] };
}

/** Lines that start like a comment. In a shell or a program "--" does not. */
const isComment = (line: string, lang?: string) =>
  (lang === "sql" ? /^\s*(#|\/\/|--)/ : /^\s*(#|\/\/)/).test(line) &&
  !line.startsWith("#!");

function Line({
  text,
  lang,
  lit,
}: {
  text: string;
  lang?: string;
  lit: boolean;
}) {
  const className = ["l", isComment(text, lang) && "c", lit && "hl"]
    .filter(Boolean)
    .join(" ");
  if (!text.startsWith("$ "))
    return <span className={className}>{text || " "}</span>;
  return (
    <span className={className}>
      <span className="ps">$ </span>
      {text.slice(2)}
    </span>
  );
}

/** A terminal or a file, with a caption and a Copy button that leaves out the "$ " prompts. */
export default function CodeBlock({
  name,
  lang,
  lines,
  highlight = [],
}: {
  name: string;
  lang?: string;
  lines: string[];
  /** Lines to light up, counted from 0. */
  highlight?: number[];
}) {
  const id = useId();
  const { copy, copied, button, spoken } = useCopy(
    lines.map(line => line.replace(/^\$ /, "")).join("\n")
  );
  return (
    <figure className="art-code on-dark">
      <figcaption>
        <span id={id}>{name}</span>
        <button
          type="button"
          className={copied ? "art-copy done" : "art-copy"}
          aria-label={`Copy: ${name}`}
          onClick={copy}
        >
          {button}
        </button>
      </figcaption>
      <pre tabIndex={0} role="group" aria-labelledby={id}>
        <code>
          {lines.map((line, i) => (
            <Line key={i} text={line} lang={lang} lit={highlight.includes(i)} />
          ))}
        </code>
      </pre>
      <span className="vh" role="status">
        {spoken}
      </span>
    </figure>
  );
}
