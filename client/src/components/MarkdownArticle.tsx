import Markdown, { type Components, type ExtraProps } from "react-markdown";
import remarkGfm from "remark-gfm";
import CodeBlock from "@/components/CodeBlock";
import { addressOf } from "@/lib/nav";

// Renders a blog post body. react-markdown does not render raw HTML and drops
// unsafe URL schemes (javascript: and the like). GFM adds tables, strikethrough,
// task lists, footnotes and autolinked URLs. The stylesheet knows every element
// this can produce (.prose), so only those that need more than a style are here.
// Each passes on the attributes GFM sets and drops react-markdown's `node`.

type Node = NonNullable<ExtraProps["node"]>["children"][number];

function textOf(node: Node): string {
  if ("value" in node) return node.value;
  return "children" in node ? node.children.map(textOf).join("") : "";
}

/** Heading text → anchor id, so a section can be linked to directly. */
function anchorId(heading: Node): string {
  return textOf(heading)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

/** The heading cells of a table. */
function columnsOf(node: Node): string[] {
  if (!("children" in node)) return [];
  if (node.type === "element" && node.tagName === "th") return [textOf(node)];
  return node.children.flatMap(columnsOf);
}

const components: Components = {
  // The page's title is its h1.
  h1: ({ node, ...rest }) => <h2 id={anchorId(node!)} {...rest} />,
  h2: ({ node, ...rest }) => <h2 id={anchorId(node!)} {...rest} />,
  h3: ({ node, ...rest }) => <h3 id={anchorId(node!)} {...rest} />,
  a: ({ node: _node, href = "", children, ...rest }) => {
    // An unsafe URL arrives here emptied; show the text rather than a dead link.
    // GFM also links bare addresses (user@lab.htb), which are never real contacts.
    if (!href || href.startsWith("mailto:")) return children;
    const outward = /^https?:/.test(href);
    return (
      <a
        {...rest}
        href={outward ? href : addressOf(href)}
        target={outward ? "_blank" : undefined}
        rel={outward ? "noopener" : undefined}
      >
        {children}
      </a>
    );
  },
  // The stylesheet draws the numbers, so it has to be told where they start.
  ol: ({ node: _node, start = 1, ...rest }) => (
    <ol start={start} style={{ counterReset: `o ${start - 1}` }} {...rest} />
  ),
  // A numbered item is a grid (its number, its text), so the text is one element.
  li: ({ node: _node, children, ...rest }) => (
    <li {...rest}>
      <div>{children}</div>
    </li>
  ),
  input: ({ node: _node, ...rest }) => (
    <input {...rest} aria-label={rest.checked ? "Done" : "Not done"} />
  ),
  pre: ({ node }) => {
    const [code] = node!.children;
    const [name] =
      "properties" in code ? [code.properties.className].flat() : [];
    const lang = name && String(name).replace("language-", "");
    return (
      <CodeBlock
        name={lang || "code"}
        lang={lang || undefined}
        lines={textOf(code).trimEnd().split("\n")}
      />
    );
  },
  img: ({ node: _node, alt = "", ...rest }) => (
    <img alt={alt} loading="lazy" {...rest} />
  ),
  table: ({ node, ...rest }) => (
    <div
      className="tbl"
      tabIndex={0}
      role="region"
      aria-label={`Table: ${columnsOf(node!).join(", ")}`}
    >
      <table {...rest} />
    </div>
  ),
  th: ({ node: _node, ...rest }) => <th scope="col" {...rest} />,
};

export default function MarkdownArticle({ markdown }: { markdown: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      remarkRehypeOptions={{ footnoteLabelProperties: { className: ["vh"] } }}
      components={components}
    >
      {markdown}
    </Markdown>
  );
}
