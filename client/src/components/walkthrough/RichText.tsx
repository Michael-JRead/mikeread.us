import type { ReactNode } from "react";
import PlainText from "@/components/PlainText";
import { addressOf } from "@/lib/nav";

// Renders a restricted inline-markdown subset as React nodes — no HTML injection,
// no JSX escaping of the source. Supported (evaluated left-to-right):
//   `code`   → <code>
//   **bold** → <strong>, which may hold `code`
//   *italic* → <em>, which may hold `code`
//   [text](url) → <a>  (external http(s) opens a new tab; /internal & #anchor stay in-page)
//
// Anything not matched renders as a literal text node, so `{ } < >` in prose are safe.

const TOKEN = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
const LINK = /^\[([^\]]+)\]\(([^)]+)\)$/;

function render(part: string, key: number): ReactNode {
  if (part.startsWith("`") && part.endsWith("`"))
    return <code key={key}>{part.slice(1, -1)}</code>;
  if (part.startsWith("**") && part.endsWith("**"))
    return (
      <strong key={key}>
        <RichText text={part.slice(2, -2)} />
      </strong>
    );
  if (part.length > 2 && part.startsWith("*") && part.endsWith("*"))
    return (
      <em key={key}>
        <RichText text={part.slice(1, -1)} />
      </em>
    );
  const link = part.match(LINK);
  if (link) {
    const [, text, url] = link;
    const outward = /^https?:/i.test(url);
    return (
      <a
        key={key}
        href={outward ? url : addressOf(url)}
        target={outward ? "_blank" : undefined}
        rel={outward ? "noopener" : undefined}
      >
        <PlainText text={text} />
      </a>
    );
  }
  return <PlainText key={key} text={part} />;
}

export default function RichText({ text }: { text: string }) {
  return text.split(TOKEN).map((part, i) => part && render(part, i));
}
