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

const blockOptions: Array<{ label: string; factory: () => Block }> = [
  { label: "Parágrafo", factory: () => ({ type: "paragraph", text: "" }) },
  { label: "Frase em destaque", factory: () => ({ type: "lead", text: "" }) },
  { label: "Título H2", factory: () => ({ type: "heading", level: 2, text: "" }) },
  { label: "Título H3", factory: () => ({ type: "heading", level: 3, text: "" }) },
  { label: "Citação", factory: () => ({ type: "quote", text: "" }) },
  { label: "Lista", factory: () => ({ type: "bullet_list", items: [""] }) },
  {
    label: "Lista numerada",
    factory: () => ({ type: "ordered_list", items: [""] }),
  },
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
  const [slash, setSlash] = useState<{
    blockKey: string;
    anchor: { x: number; y: number };
  } | null>(null);
  const [focusKey, setFocusKey] = useState<string | null>(null);

  function replaceAt(i: number, next: Block) {
    setBlocks((bs) =>
      bs.map((b, idx) =>
        idx === i ? ({ ...next, _k: b._k } as EditorBlock) : b,
      ),
    );
  }
  function moveAt(i: number, delta: number) {
    setBlocks((bs) => {
      const j = i + delta;
      if (j < 0 || j >= bs.length) return bs;
      const copy = [...bs];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });
  }
  function removeAt(i: number) {
    if (blocks.length === 1) {
      const fresh = withKey({ type: "paragraph", text: "" });
      setBlocks([fresh]);
      setFocusKey(fresh._k);
      return;
    }
    const focusOnDelete = blocks[i - 1]?._k ?? blocks[i + 1]?._k;
    setBlocks((bs) => bs.filter((_, idx) => idx !== i));
    if (focusOnDelete) setFocusKey(focusOnDelete);
  }
  function insertAfter(i: number, factory: () => Block) {
    const newBlock = withKey(factory());
    setBlocks((bs) => {
      const copy = [...bs];
      copy.splice(i + 1, 0, newBlock);
      return copy;
    });
    setFocusKey(newBlock._k);
  }

  function openSlash(blockKey: string, anchor: { x: number; y: number }) {
    setSlash({ blockKey, anchor });
  }

  function selectFromSlash(option: (typeof blockOptions)[number]) {
    if (!slash) return;
    const idx = blocks.findIndex((b) => b._k === slash.blockKey);
    if (idx === -1) {
      setSlash(null);
      return;
    }
    const newBlock = withKey(option.factory());
    setBlocks((bs) => {
      const copy = [...bs];
      copy[idx] = newBlock;
      // Separador não tem input — adicionamos um parágrafo depois pra continuar.
      if (option.label === "Separador") {
        copy.splice(idx + 1, 0, withKey({ type: "paragraph", text: "" }));
      }
      return copy;
    });
    setFocusKey(option.label === "Separador" ? null : newBlock._k);
    setSlash(null);
  }

  // Foca o bloco indicado por focusKey assim que o DOM atualizar.
  useEffect(() => {
    if (!focusKey) return;
    const id = requestAnimationFrame(() => {
      const el = document.querySelector(
        `[data-block-input="${focusKey}"]`,
      ) as HTMLInputElement | HTMLTextAreaElement | null;
      if (el) {
        el.focus();
        if ("setSelectionRange" in el) {
          const len = el.value.length;
          try {
            el.setSelectionRange(len, len);
          } catch {}
        }
      }
      setFocusKey(null);
    });
    return () => cancelAnimationFrame(id);
  }, [focusKey, blocks]);

  const stripped = blocks.map(({ _k, ...rest }) => rest as Block);

  return (
    <div className="space-y-1">
      {blocks.map((b, i) => (
        <BlockLine
          key={b._k}
          block={b}
          isFirst={i === 0}
          isLast={i === blocks.length - 1}
          onChange={(next) => replaceAt(i, next)}
          onMoveUp={() => moveAt(i, -1)}
          onMoveDown={() => moveAt(i, +1)}
          onRemove={() => removeAt(i)}
          onSlash={(anchor) => openSlash(b._k, anchor)}
          onEnterAtEnd={() =>
            insertAfter(i, () => ({ type: "paragraph", text: "" }))
          }
          onBackspaceEmpty={() => removeAt(i)}
        />
      ))}

      <div className="pt-3">
        <button
          type="button"
          onClick={() =>
            insertAfter(blocks.length - 1, () => ({
              type: "paragraph",
              text: "",
            }))
          }
          className="text-sm text-muted transition-colors hover:text-fg"
        >
          + adicionar parágrafo
        </button>
        <p className="mt-1.5 text-xs text-muted/80">
          Em uma linha vazia, digite{" "}
          <kbd className="rounded border border-border bg-surface px-1 font-mono text-[0.85em]">
            /
          </kbd>{" "}
          para escolher um tipo de bloco (título, citação, lista, código…).
        </p>
      </div>

      {slash && (
        <SlashMenu
          anchor={slash.anchor}
          onSelect={selectFromSlash}
          onClose={() => setSlash(null)}
        />
      )}

      <input type="hidden" name={name} value={JSON.stringify(stripped)} />
    </div>
  );
}

/* =============================================================================
 * Linha de bloco (sem card): apenas o input + controles flutuantes no hover
 * ============================================================================= */

function BlockLine({
  block,
  isFirst,
  isLast,
  onChange,
  onMoveUp,
  onMoveDown,
  onRemove,
  onSlash,
  onEnterAtEnd,
  onBackspaceEmpty,
}: {
  block: EditorBlock;
  isFirst: boolean;
  isLast: boolean;
  onChange: (next: Block) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  onSlash: (anchor: { x: number; y: number }) => void;
  onEnterAtEnd: () => void;
  onBackspaceEmpty: () => void;
}) {
  return (
    <div className="group relative py-0.5">
      <BlockBody
        block={block}
        onChange={onChange}
        onSlash={onSlash}
        onEnterAtEnd={onEnterAtEnd}
        onBackspaceEmpty={onBackspaceEmpty}
        isFirst={isFirst}
      />
      <div className="pointer-events-none absolute right-0 top-0.5 z-10 flex items-center gap-0.5 opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
        <IconBtn label="Mover acima" disabled={isFirst} onClick={onMoveUp}>
          ↑
        </IconBtn>
        <IconBtn label="Mover abaixo" disabled={isLast} onClick={onMoveDown}>
          ↓
        </IconBtn>
        <IconBtn label="Excluir" onClick={onRemove} danger>
          ✕
        </IconBtn>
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
      className={`rounded px-1.5 py-0.5 text-xs text-muted transition-colors disabled:opacity-30 ${
        danger ? "hover:text-red-500" : "hover:text-fg"
      } hover:bg-surface`}
    >
      {children}
    </button>
  );
}

/* =============================================================================
 * Renderização por tipo de bloco — sem chrome, parece um documento corrente
 * ============================================================================= */

function BlockBody({
  block,
  onChange,
  onSlash,
  onEnterAtEnd,
  onBackspaceEmpty,
  isFirst,
}: {
  block: EditorBlock;
  onChange: (next: Block) => void;
  onSlash: (anchor: { x: number; y: number }) => void;
  onEnterAtEnd: () => void;
  onBackspaceEmpty: () => void;
  isFirst: boolean;
}) {
  function handleTextKeyDown(
    e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
    text: string,
  ) {
    const target = e.currentTarget;
    const isEmpty = text.length === 0;

    if (e.key === "/" && isEmpty) {
      e.preventDefault();
      const rect = target.getBoundingClientRect();
      onSlash({ x: rect.left, y: rect.bottom + 6 });
      return;
    }

    if (e.key === "Enter" && !e.shiftKey) {
      const isHeading = block.type === "heading";
      const atEnd = target.selectionStart === text.length;
      if (isHeading || atEnd) {
        e.preventDefault();
        onEnterAtEnd();
        return;
      }
    }

    if (e.key === "Backspace" && isEmpty && !isFirst) {
      e.preventDefault();
      onBackspaceEmpty();
      return;
    }
  }

  switch (block.type) {
    case "paragraph":
      return (
        <textarea
          data-block-input={block._k}
          value={block.text}
          placeholder="Escreva ou pressione / para inserir um bloco…"
          rows={1}
          onChange={(e) =>
            onChange({ type: "paragraph", text: e.target.value })
          }
          onKeyDown={(e) => handleTextKeyDown(e, block.text)}
          className="block w-full resize-none border-0 bg-transparent leading-relaxed text-fg placeholder:text-muted/60 outline-none [field-sizing:content]"
        />
      );

    case "lead":
      return (
        <textarea
          data-block-input={block._k}
          value={block.text}
          placeholder="Frase em destaque…"
          rows={1}
          onChange={(e) => onChange({ type: "lead", text: e.target.value })}
          onKeyDown={(e) => handleTextKeyDown(e, block.text)}
          className="block w-full resize-none border-0 bg-transparent font-serif text-xl leading-relaxed text-fg italic placeholder:text-muted/60 outline-none [field-sizing:content]"
        />
      );

    case "heading":
      return (
        <input
          data-block-input={block._k}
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
          onKeyDown={(e) => handleTextKeyDown(e, block.text)}
          className={`block w-full border-0 bg-transparent font-serif text-fg placeholder:text-muted/60 outline-none ${
            block.level === 2 ? "text-2xl" : "text-xl"
          }`}
        />
      );

    case "quote":
      return (
        <div className="border-l-2 border-accent pl-4">
          <textarea
            data-block-input={block._k}
            value={block.text}
            placeholder="Texto da citação…"
            rows={1}
            onChange={(e) =>
              onChange({
                type: "quote",
                text: e.target.value,
                ...(block.source ? { source: block.source } : {}),
              })
            }
            onKeyDown={(e) => handleTextKeyDown(e, block.text)}
            className="block w-full resize-none border-0 bg-transparent italic text-fg/90 placeholder:text-muted/60 outline-none [field-sizing:content]"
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
            className="mt-0.5 block w-full border-0 bg-transparent text-sm text-muted placeholder:text-muted/60 outline-none"
          />
        </div>
      );

    case "bullet_list":
      return (
        <ListEditor
          marker="bullet"
          items={block.items}
          blockKey={block._k}
          onChange={(items) => onChange({ type: "bullet_list", items })}
        />
      );
    case "ordered_list":
      return (
        <ListEditor
          marker="ordered"
          items={block.items}
          blockKey={block._k}
          onChange={(items) => onChange({ type: "ordered_list", items })}
        />
      );

    case "code":
      return (
        <div className="overflow-hidden rounded-md border border-border bg-surface">
          <input
            type="text"
            value={block.language ?? ""}
            placeholder="linguagem (opcional)"
            onChange={(e) =>
              onChange({
                type: "code",
                code: block.code,
                ...(e.target.value ? { language: e.target.value } : {}),
              })
            }
            className="block w-full border-b border-border bg-bg/30 px-3 py-1.5 font-mono text-xs text-muted placeholder:text-muted/60 outline-none"
          />
          <textarea
            data-block-input={block._k}
            value={block.code}
            placeholder="// código"
            spellCheck={false}
            rows={Math.max(3, block.code.split("\n").length + 1)}
            onChange={(e) =>
              onChange({
                type: "code",
                code: e.target.value,
                ...(block.language ? { language: block.language } : {}),
              })
            }
            className="block w-full resize-y border-0 bg-transparent px-3 py-2 font-mono text-sm leading-relaxed text-fg placeholder:text-muted/60 outline-none"
          />
        </div>
      );

    case "divider":
      return (
        <div className="py-3">
          <hr className="border-border" />
        </div>
      );
  }
}

/* =============================================================================
 * ListEditor — itens em fluxo, Enter cria item novo, Backspace em item vazio remove
 * ============================================================================= */

function ListEditor({
  marker,
  items,
  blockKey,
  onChange,
}: {
  marker: "bullet" | "ordered";
  items: string[];
  blockKey: string;
  onChange: (items: string[]) => void;
}) {
  function update(i: number, v: string) {
    onChange(items.map((it, idx) => (idx === i ? v : it)));
  }

  function focusItem(targetIndex: number) {
    requestAnimationFrame(() => {
      const inputs = document.querySelectorAll(
        `[data-list-input="${blockKey}"]`,
      ) as NodeListOf<HTMLInputElement>;
      const el = inputs[Math.max(0, Math.min(targetIndex, inputs.length - 1))];
      el?.focus();
    });
  }

  function onItemKeyDown(
    e: React.KeyboardEvent<HTMLInputElement>,
    i: number,
  ) {
    if (e.key === "Enter") {
      e.preventDefault();
      const newItems = [...items];
      newItems.splice(i + 1, 0, "");
      onChange(newItems);
      focusItem(i + 1);
      return;
    }
    if (e.key === "Backspace" && items[i] === "" && items.length > 1) {
      e.preventDefault();
      onChange(items.filter((_, idx) => idx !== i));
      focusItem(Math.max(0, i - 1));
      return;
    }
  }

  return (
    <div className="space-y-0.5">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-6 shrink-0 text-right text-sm text-muted">
            {marker === "bullet" ? "•" : `${i + 1}.`}
          </span>
          <input
            type="text"
            data-list-input={blockKey}
            data-block-input={i === 0 ? blockKey : undefined}
            value={item}
            placeholder="item"
            onChange={(e) => update(i, e.target.value)}
            onKeyDown={(e) => onItemKeyDown(e, i)}
            className="flex-1 border-0 bg-transparent text-fg placeholder:text-muted/60 outline-none"
          />
        </div>
      ))}
    </div>
  );
}

/* =============================================================================
 * Slash menu — abre quando user digita "/" em parágrafo vazio
 * ============================================================================= */

function SlashMenu({
  anchor,
  onSelect,
  onClose,
}: {
  anchor: { x: number; y: number };
  onSelect: (option: (typeof blockOptions)[number]) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const filtered = blockOptions.filter((o) =>
    fold(o.label).includes(fold(query)),
  );

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    setHighlighted(0);
  }, [query]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [onClose]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted((h) => Math.min(h + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const o = filtered[highlighted];
      if (o) onSelect(o);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  }

  return (
    <div
      ref={menuRef}
      role="menu"
      style={{ position: "fixed", left: anchor.x, top: anchor.y }}
      className="z-50 w-64 overflow-hidden rounded-md border border-border bg-bg shadow-xl"
    >
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Filtrar tipos…"
        className="block w-full border-b border-border bg-transparent px-3 py-2 text-sm text-fg placeholder:text-muted outline-none"
      />
      <ul className="max-h-64 overflow-y-auto py-1">
        {filtered.map((o, i) => (
          <li key={o.label}>
            <button
              type="button"
              onClick={() => onSelect(o)}
              onMouseEnter={() => setHighlighted(i)}
              className={`block w-full px-3 py-1.5 text-left text-sm transition-colors ${
                i === highlighted ? "bg-surface text-fg" : "text-fg/80"
              }`}
            >
              {o.label}
            </button>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="px-3 py-2 text-sm text-muted">
            Nenhum tipo encontrado.
          </li>
        )}
      </ul>
    </div>
  );
}

function fold(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}
