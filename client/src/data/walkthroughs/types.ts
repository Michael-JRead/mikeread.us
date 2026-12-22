// Typed content model for HTB machine walkthroughs.
//
// Walkthroughs are stored as DATA (not hand-written JSX) so that shell/SQL/code
// — full of `{ } < > $` and quotes — never has to be escaped into JSX. Code
// blocks are plain string arrays; prose supports a tiny inline-markdown subset
// rendered by <RichText> (see components/walkthrough/RichText.tsx):
//   `code`  •  **bold**  •  *italic*  •  [text](https://url or /internal or #anchor)
//
// A code block's `highlight` lists the lines to light up, counted from 0. The build
// fails if one is past the end of the block.

export type Block =
  | { kind: "p"; text: string }
  | { kind: "epigraph"; text: string }
  | { kind: "h3"; text: string }
  | { kind: "h4"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "code"; lang?: string; label?: string; lines: string[]; highlight?: number[] }
  | { kind: "callout"; variant: "note" | "tip" | "warn" | "key"; title: string; text: string }
  | { kind: "table"; columns: string[]; rows: string[][] };

export interface WalkSection {
  id: string; // anchor id, kebab-case
  num: string; // "00", "01", ... shown in the TOC + heading
  title: string;
  blocks: Block[];
}

export interface WalkthroughDoc {
  slug: string; // URL slug: /hackthebox/walkthroughs/<slug>
  name: string; // display name, e.g. "White Rabbit"
  os: "Linux" | "Windows" | "Other";
  difficulty: "Easy" | "Medium" | "Hard" | "Insane";
  retired: string; // human date the box retired, e.g. "Dec 2025"
  ip?: string; // e.g. "10.10.11.x"
  tags: string[]; // techniques
  lede: string; // first paragraph (inline markdown supported)
  summary: string; // the sentence under the name
  sections: WalkSection[];
}
