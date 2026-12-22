/** Plain words in a row. Nothing when there are none. */
export default function Tags({
  tags,
  label = "Tags",
}: {
  tags: string[];
  label?: string;
}) {
  if (tags.length === 0) return null;
  return (
    <ul className="tags" aria-label={label}>
      {tags.map(tag => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  );
}
