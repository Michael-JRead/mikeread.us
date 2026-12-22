import { Fragment } from "react";
import CodeBlock from "@/components/CodeBlock";
import type { Block } from "@/data/walkthroughs/types";
import RichText from "./RichText";

type BlockOf<Kind> = Extract<Block, { kind: Kind }>;

const CALLOUTS = {
  note: "Note",
  tip: "Tip",
  warn: "Warning",
  key: "Key point",
};

function Callout({ block }: { block: BlockOf<"callout"> }) {
  return (
    <div className="note" role="note" data-v={block.variant}>
      <span className="note-k">{CALLOUTS[block.variant]}</span>
      <b className="note-t">
        <RichText text={block.title} />
      </b>
      <p>
        <RichText text={block.text} />
      </p>
    </div>
  );
}

function Table({ block: { columns, rows } }: { block: BlockOf<"table"> }) {
  return (
    <div
      className="tbl"
      tabIndex={0}
      role="region"
      aria-label={`Table: ${columns.join(", ")}`}
    >
      <table>
        <thead>
          <tr>
            {columns.map(column => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>
                  <RichText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderBlock(block: Block, underH3: boolean) {
  switch (block.kind) {
    case "p":
      return (
        <p>
          <RichText text={block.text} />
        </p>
      );
    case "epigraph":
      return (
        <p className="art-epi">
          <RichText text={block.text} />
        </p>
      );
    case "h3":
      return (
        <h3>
          <RichText text={block.text} />
        </h3>
      );
    case "h4": {
      // Without an h3 above it, an h4 would skip a level of the outline.
      const Heading = underH3 ? "h4" : "h3";
      return (
        <Heading className={underH3 ? undefined : "h4"}>
          <RichText text={block.text} />
        </Heading>
      );
    }
    case "ul":
      return (
        <ul>
          {block.items.map((item, i) => (
            <li key={i}>
              <RichText text={item} />
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol>
          {block.items.map((item, i) => (
            // The item is a grid (its number, its text), so the text is one element.
            <li key={i}>
              <span>
                <RichText text={item} />
              </span>
            </li>
          ))}
        </ol>
      );
    case "code":
      return (
        <CodeBlock
          name={block.label ?? block.lang ?? "code"}
          lang={block.lang}
          lines={block.lines}
          highlight={block.highlight}
        />
      );
    case "callout":
      return <Callout block={block} />;
    case "table":
      return <Table block={block} />;
  }
}

/** The blocks of one section. */
export function Blocks({ blocks }: { blocks: Block[] }) {
  const firstH3 = blocks.findIndex(block => block.kind === "h3");
  return blocks.map((block, i) => (
    <Fragment key={i}>
      {renderBlock(block, firstH3 !== -1 && firstH3 < i)}
    </Fragment>
  ));
}
