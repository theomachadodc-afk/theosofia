import type { Block } from "@/lib/types";

function renderInline(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.9em] text-fg"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "paragraph":
      return <p className="text-fg/90">{renderInline(block.text)}</p>;

    case "lead":
      return (
        <p className="font-serif text-xl leading-relaxed text-fg italic">
          {renderInline(block.text)}
        </p>
      );

    case "quote":
      return (
        <blockquote className="my-2 border-l-2 border-accent pl-5 italic text-fg/90">
          <p>{renderInline(block.text)}</p>
          {block.source && (
            <footer className="mt-2 text-sm not-italic text-muted">
              — {block.source}
            </footer>
          )}
        </blockquote>
      );

    case "bullet_list":
      return (
        <ul className="ml-6 list-disc space-y-1.5 text-fg/90 marker:text-muted">
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>
      );

    case "ordered_list":
      return (
        <ol className="ml-6 list-decimal space-y-1.5 text-fg/90 marker:text-muted">
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ol>
      );

    case "heading":
      return block.level === 2 ? (
        <h2 className="mt-10 mb-2 font-serif text-2xl text-fg">{block.text}</h2>
      ) : (
        <h3 className="mt-8 mb-2 font-serif text-xl text-fg">{block.text}</h3>
      );

    case "code":
      return (
        <pre className="overflow-x-auto rounded-md border border-border bg-surface p-4 font-mono text-sm leading-relaxed text-fg">
          <code>{block.code}</code>
        </pre>
      );

    case "divider":
      return <hr className="my-4 border-border" />;
  }
}

export default function BlockRenderer({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose-blog space-y-5 text-base">
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
    </div>
  );
}
