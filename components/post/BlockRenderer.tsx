import type { Block } from "@/lib/types";
import { slugify } from "@/lib/post-utils";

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

function HeadingAnchor({ id }: { id: string }) {
  return (
    <a
      href={`#${id}`}
      aria-label="Link para esta seção"
      className="absolute -left-6 text-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
    >
      #
    </a>
  );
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
        <blockquote className="my-6 rounded-r-md border-l-4 border-accent bg-surface/50 py-4 pl-6 pr-4 italic text-fg/90">
          <p>{renderInline(block.text)}</p>
          {block.source && (
            <footer className="mt-3 text-sm not-italic text-muted">
              — {block.source}
            </footer>
          )}
        </blockquote>
      );

    case "bullet_list":
      return (
        <ul className="my-2 ml-6 list-disc space-y-2 text-fg/90 marker:text-accent">
          {block.items.map((item, i) => (
            <li key={i} className="pl-1">
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );

    case "ordered_list":
      return (
        <ol className="my-2 ml-6 list-decimal space-y-2 text-fg/90 marker:text-accent marker:font-medium">
          {block.items.map((item, i) => (
            <li key={i} className="pl-1">
              {renderInline(item)}
            </li>
          ))}
        </ol>
      );

    case "heading": {
      const id = slugify(block.text) || undefined;
      return block.level === 2 ? (
        <h2
          id={id}
          className="group relative mt-12 mb-3 font-serif text-2xl text-fg"
        >
          {id && <HeadingAnchor id={id} />}
          {block.text}
        </h2>
      ) : (
        <h3
          id={id}
          className="group relative mt-8 mb-2 font-serif text-xl text-fg"
        >
          {id && <HeadingAnchor id={id} />}
          {block.text}
        </h3>
      );
    }

    case "code":
      return (
        <div className="my-6 overflow-hidden rounded-lg border border-border bg-surface shadow-sm">
          {block.language && (
            <div className="border-b border-border bg-bg/40 px-4 py-1.5 font-mono text-xs uppercase tracking-wider text-muted">
              {block.language}
            </div>
          )}
          <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed text-fg">
            <code>{block.code}</code>
          </pre>
        </div>
      );

    case "divider":
      return (
        <hr className="my-8 border-0 border-t border-border" aria-hidden="true" />
      );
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
