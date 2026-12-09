export default function InlineText({ text, className = "" }) {
  const chunks = String(text).split(/(`[^`]+`)/g);

  return (
    <span className={className}>
      {chunks.map((chunk, index) => {
        if (chunk.startsWith("`") && chunk.endsWith("`")) {
          return (
            <code
              key={`${chunk}-${index}`}
              className="rounded-md border border-ink/10 bg-ink/[0.055] px-1.5 py-0.5 font-mono text-[0.86em] font-semibold text-ink"
            >
              {chunk.slice(1, -1)}
            </code>
          );
        }
        return chunk;
      })}
    </span>
  );
}
