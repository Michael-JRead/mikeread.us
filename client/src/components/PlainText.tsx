import { Fragment } from "react";

/**
 * Text from the data files, set so that an arrow or a dash never starts a line.
 * The typeface has no "→", so the stylesheet draws one over the character (.to):
 * copied text still has it, and a screen reader says "then".
 */
export default function PlainText({ text }: { text: string }) {
  const parts = text.replace(/ ([—–]) /g, "\u00a0$1 ").split(/\s*→\s*/);
  return parts.map((part, i) => {
    // The space goes into the same string as the words: the browser sets two
    // neighbouring strings a hair further apart than one.
    const words =
      i > 0 ? ` ${part}` : part || (/^\s/.test(text) ? "\u00a0" : "");
    if (i === parts.length - 1) return <Fragment key={i}>{words}</Fragment>;
    const arrow = (
      <span className="to" role="img" aria-label="then">
        →
      </span>
    );
    // Tied to the word before it. There is none after a `code` span, and one that
    // is too long for a phone's line has to be free to break.
    const lastWord = words.match(/\S+$/)?.[0];
    if (!lastWord || lastWord.length > 20)
      return (
        <Fragment key={i}>
          {lastWord ? `${words} ` : words}
          {arrow}
        </Fragment>
      );
    return (
      <Fragment key={i}>
        {words.slice(0, -lastWord.length)}
        <span className="nb">
          {`${lastWord}\u00a0`}
          {arrow}
        </span>
      </Fragment>
    );
  });
}
