"use client";

import { useEffect, useRef, useState } from "react";
import type { Block } from "@/lib/types";

type EditorBlock = Block & { _k: string };

let counter = 0;
function key(): string {
  counter += 1;
  return `b${counter}_${Math.random().toString(36).slice(2, 8)}`;
}

function withKey(b: Block): EditorBlock {
  return { ...b, _k: key() } as EditorBlock;
}

const addOptions: Array<{ label: string; factory: () => Block }> = [
  { label: "Parágrafo", factory: () => ({ type: "paragraph", text: "" }) },
  { label: "Frase em destaque", factory: () => ({ type: "lead", text: "" }) },
  { label: "Título H2", factory: () => ({ type: "heading", level: 2, text: "" }) },
  { label: "Título H3", factory: () => ({ type: "heading", level: 3, text: "" }) },
  { label: "Citação", factory: () => ({ type: "quote", text: "" }) },
  { label: "Lista", factory: () => ({ type: "bullet_list", items: [""] }) },
  { label: "Lista numerada", factory: () => ({ type: "ordered_list", items: [""] }) },
  { label: "Código", factory: () => ({ type: "code", code: "" }) },
  { label: "Separador", factory: () => ({ type: "divider" }) },
];

export default function BlockEditor({
  initial,
  name,
}: {
  initial: Block[];
  name: string;
}) {
  const [blocks, setBlocks] = useState<EditorBlock[]>(() =>
    initial.length > 0
      ? initial.map(withKey)
      : [withKey({ type: "paragraph", text: "" })],
  );

  function replaceAt(i: number, next: Block) {
    setBlocks((bs) =>
      bs.map((b, idx) =>
        idx === i ? ({ ...next, _k: b._k } as EditorBlock) : b,
      ),
    );
  }

  function move(i: number, delta: number) {
    setBlocks((bs) => {
      const j = i + delta;
      if (j < 0 || j >= bs.length) return bs;
      const copy = [...bs];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });
  }

  function removeAt(i: number) {
    setBlocks((bs) => bs.filter((_, idx) => idx !== i));
  }

  function add(factory: () => Block) {
    setBlocks((bs) => [...bs, withKey(factory())]);
  }

  // Stripped, JSON-serializable shape that the server action consumes.
  const stripped = blocks.map(({ _k, ...rest }) => rest as Block);

  return (
    <div className="space-y-3">
      {blocks.map((b, i) => (
        <BlockCard
          key={b._k}
          block={b}
          isFirst={i === 0}
          isLast={i === blocks.length - 1}
          onChange={(next) => replaceAt(i, next)}
          onMoveUp={() => move(i, -1)}
          onMoveDown={() => move(i, +1)}
          onRemove={() => removeAt(i)}
        />
      ))}

      <AddBlockMenu onAdd={add} />

      <input type="hidden" name={name} value={JSON.stringify(stripped)} />
    </div>
  );
}

function BlockCard({
  block,
  isFirst,
  isLast,
  onChange,
  onMoveUp,
  onMoveDown,
  onRemove,
}: {
  block: EditorBlock;
  isFirst: boolean;
  isLast: boolean;
  onChange: (next: Block) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}) {
  const label =
    block.type === "heading"
      ? `Título H${block.level}`
      : blockLabels[block.type];

  return (
    <div className="overflow-hidden rounded border border-border bg-bg">
      <header className="flex items-center justify-between border-b border-border bg-surface px-3 py-1.5 text-xs">
        <span className="text-muted">{label}</span>
        <div className="flex items-center gap-0.5 text-muted">
          <IconBtn
            label="Mover para cima"
            disabled={isFirst}
            onClick={onMoveUp}
          >
            ↑
          </IconBtn>
          <IconBtn
            label="Mover para baixo"
            disabled={isLast}
            onClick={onMoveDown}
          >
            ↓
          </IconBtn>
          <IconBtn label="Remover" onClick={onRemove} danger>
            ✕
          </IconBtn>
        </div>
      </header>
      <div className="p-3">
        <BlockBody block={block} onChange={onChange} />
      </div>
    </div>
  );
}

function IconBtn({
  children,
  label,
  onClick,
  disabled,
  danger,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`px-1.5 py-0.5 transition-colors disabled:opacity-30 ${
        danger ? "hover:text-red-500" : "hover:text-fg"
      }`}
    >
      {children}
    </button>
  );
}

const blockLabels: Record<Exclude<Block["type"], "heading">, string> = {
  paragraph: "Parágrafo",
  lead: "Frase em destaque",
  quote: "Citação",
  bullet_list: "Lista",
  ordered_list: "Lista numerada",
  code: "Código",
  divider: "Separador",
};

function BlockBody({
  block,
  onChange,
}: {
  block: EditorBlock;
  onChange: (next: Block) => void;
}) {
  switch (block.type) {
    case "paragraph":
      return (
        <AutoTextarea
          value={block.text}
          placeholder="Escreva o parágrafo…"
          onChange={(text) => onChange({ type: "paragraph", text })}
        />
      );

    case "lead":
      return (
        <AutoTextarea
          value={block.text}
          placeholder="Frase em destaque…"
          italic
          onChange={(text) => onChange({ type: "lead", text })}
        />
      );

    case "heading":
      return (
        <input
          type="text"
          value={block.text}
          placeholder={`Título H${block.level}…`}
          onChange={(e) =>
            onChange({
              type: "heading",
              level: block.level,
              text: e.target.value,
            })
          }
          className="block w-full bg-transparent font-serif text-xl text-fg outline-none"
        />
      );

    case "quote":
      return (
        <div className="space-y-2">
          <AutoTextarea
            value={block.text}
            placeholder="Texto da citação…"
            onChange={(text) =>
              onChange({
                type: "quote",
                text,
                ...(block.source ? { source: block.source } : {}),
              })
            }
          />
          <input
            type="text"
            value={block.source ?? ""}
            placeholder="Fonte (opcional)"
            onChange={(e) =>
              onChange({
                type: "quote",
                text: block.text,
                ...(e.target.value ? { source: e.target.value } : {}),
              })
            }
            className="block w-full border-t border-border bg-transparent pt-2 text-sm text-muted outline-none"
          />
        </div>
      );

    case "bullet_list":
      return (
        <ListEditor
          marker="bullet"
          items={block.items}
          onChange={(items) => onChange({ type: "bullet_list", items })}
        />
      );

    case "ordered_list":
      return (
        <ListEditor
          marker="ordered"
          items={block.items}
          onChange={(items) => onChange({ type: "ordered_list", items })}
        />
      );

    case "code":
      return (
        <div className="space-y-2">
          <input
            type="text"
            value={block.language ?? ""}
            placeholder="linguagem (ex: typescript)"
            onChange={(e) =>
              onChange({
                type: "code",
                code: block.code,
                ...(e.target.value ? { language: e.target.value } : {}),
              })
            }
            className="block w-full bg-transparent font-mono text-xs text-muted outline-none"
          />
          <textarea
            value={block.code}
            placeholder="Cole o código aqui…"
            spellCheck={false}
            rows={Math.max(4, block.code.split("\n").length + 1)}
            onChange={(e) =>
              onChange({
                type: "code",
                code: e.target.value,
                ...(block.language ? { language: block.language } : {}),
              })
            }
            className="block w-full resize-y rounded border border-border bg-surface px-3 py-2 font-mono text-sm leading-relaxed text-fg outline-none"
          />
        </div>
      );

    case "divider":
      return (
        <div className="py-2">
          <hr className="border-border" />
          <p className="mt-2 text-center text-xs text-muted">— separador —</p>
        </div>
      );
  }
}

function AutoTextarea({
  value,
  placeholder,
  italic,
  onChange,
}: {
  value: string;
  placeholder?: string;
  italic?: boolean;
  onChange: (v: string) => void;
}) {
  const rows = Math.max(2, value.split("\n").length);
  return (
    <textarea
      value={value}
      placeholder={placeholder}
      rows={rows}
      onChange={(e) => onChange(e.target.value)}
      className={`block w-full resize-y bg-transparent leading-relaxed text-fg outline-none ${
        italic ? "font-serif text-lg italic" : ""
      }`}
    />
  );
}

function ListEditor({
  marker,
  items,
  onChange,
}: {
  marker: "bullet" | "ordered";
  items: string[];
  onChange: (items: string[]) => void;
}) {
  const update = (i: number, v: string) =>
    onChange(items.map((it, idx) => (idx === i ? v : it)));
  const remove = (i: number) =>
    onChange(items.filter((_, idx) => idx !== i));
  const add = () => onChange([...items, ""]);

  return (
    <div className="space-y-1.5">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-6 shrink-0 text-right text-sm text-muted">
            {marker === "bullet" ? "•" : `${i + 1}.`}
          </span>
          <input
            type="text"
            value={item}
            placeholder="item da lista"
            onChange={(e) => update(i, e.target.value)}
            className="flex-1 bg-transparent text-fg outline-none"
          />
          <button
            type="button"
            onClick={() => remove(i)}
            disabled={items.length <= 1}
            className="px-1 text-xs text-muted hover:text-red-500 disabled:opacity-30"
            aria-label="Remover item"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={add}
        className="ml-8 text-sm text-muted transition-colors hover:text-fg"
      >
        + Adicionar item
      </button>
    </div>
  );
}

function AddBlockMenu({ onAdd }: { onAdd: (factory: () => Block) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="rounded border border-dashed border-border px-4 py-3 text-sm text-muted transition-colors hover:border-fg hover:text-fg"
      >
        + Adicionar bloco
      </button>
      {open && (
        <div
          role="menu"
          className="absolute left-0 top-full z-10 mt-2 w-56 overflow-hidden rounded border border-border bg-bg shadow-xl"
        >
          {addOptions.map((opt) => (
            <button
              type="button"
              role="menuitem"
              key={opt.label}
              onClick={() => {
                onAdd(opt.factory);
                setOpen(false);
              }}
              className="block w-full px-4 py-2 text-left text-sm text-fg transition-colors hover:bg-surface"
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
