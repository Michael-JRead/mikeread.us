/** The inline markdown that write-ups carry (see RichText.tsx), as plain words. */
export const withoutMarkdown = (text: string) =>
  text
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1");
