"use client";

import { type ReactNode } from "react";

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const blocks = parseBlocks(content);

  return (
    <div className="text-sm leading-relaxed space-y-3">
      {blocks.map((block, i) => (
        <RenderBlock key={i} block={block} />
      ))}
    </div>
  );
}

type MdBlock =
  | { type: "heading"; level: 1 | 2 | 3; text: string }
  | { type: "hr" }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "paragraph"; text: string };

function parseBlocks(content: string): MdBlock[] {
  const blocks: MdBlock[] = [];
  const rawBlocks = content.split(/\n\n+/);

  for (const raw of rawBlocks) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    if (/^-{3,}$|^\*{3,}$|^_{3,}$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      continue;
    }

    if (trimmed.startsWith("###")) {
      blocks.push({ type: "heading", level: 3, text: trimmed.replace(/^###\s*/, "") });
      continue;
    }
    if (trimmed.startsWith("##")) {
      blocks.push({ type: "heading", level: 2, text: trimmed.replace(/^##\s*/, "") });
      continue;
    }
    if (trimmed.startsWith("#")) {
      blocks.push({ type: "heading", level: 1, text: trimmed.replace(/^#\s*/, "") });
      continue;
    }

    const lines = trimmed.split("\n");

    if (isTable(lines)) {
      const table = parseTable(lines);
      if (table) {
        blocks.push(table);
        continue;
      }
    }

    const listLines = lines.filter((l) => l.trim() !== "");
    const allUnordered = listLines.length > 0 && listLines.every((l) => /^\s*[-*•]\s/.test(l));
    const allOrdered = listLines.length > 0 && listLines.every((l) => /^\s*\d+[.)]\s/.test(l));

    if (allUnordered) {
      blocks.push({
        type: "ul",
        items: listLines.map((l) => l.replace(/^\s*[-*•]\s*/, "")),
      });
      continue;
    }

    if (allOrdered) {
      blocks.push({
        type: "ol",
        items: listLines.map((l) => l.replace(/^\s*\d+[.)]\s*/, "")),
      });
      continue;
    }

    const mixed = parseMixedBlock(lines);
    blocks.push(...mixed);
  }

  return mergeConsecutiveLists(blocks);
}

function mergeConsecutiveLists(blocks: MdBlock[]): MdBlock[] {
  const merged: MdBlock[] = [];

  for (const block of blocks) {
    const prev = merged[merged.length - 1];

    if (block.type === "ol" && prev?.type === "ol") {
      prev.items.push(...block.items);
      continue;
    }

    if (block.type === "ul" && prev?.type === "ul") {
      prev.items.push(...block.items);
      continue;
    }

    merged.push(block);
  }

  return merged;
}

function parseMixedBlock(lines: string[]): MdBlock[] {
  const blocks: MdBlock[] = [];
  let currentList: { type: "ul" | "ol"; items: string[] } | null = null;
  let paraLines: string[] = [];

  const flushPara = () => {
    if (paraLines.length > 0) {
      blocks.push({ type: "paragraph", text: paraLines.join(" ") });
      paraLines = [];
    }
  };

  const flushList = () => {
    if (currentList) {
      blocks.push(currentList);
      currentList = null;
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushPara();
      flushList();
      continue;
    }

    if (/^-{3,}$|^\*{3,}$|^_{3,}$/.test(trimmed)) {
      flushPara();
      flushList();
      blocks.push({ type: "hr" });
      continue;
    }

    if (/^\s*[-*•]\s/.test(line)) {
      flushPara();
      if (!currentList || currentList.type !== "ul") {
        flushList();
        currentList = { type: "ul", items: [] };
      }
      currentList.items.push(trimmed.replace(/^[-*•]\s*/, ""));
      continue;
    }

    if (/^\s*\d+[.)]\s/.test(line)) {
      flushPara();
      if (!currentList || currentList.type !== "ol") {
        flushList();
        currentList = { type: "ol", items: [] };
      }
      currentList.items.push(trimmed.replace(/^\d+[.)]\s*/, ""));
      continue;
    }

    flushList();
    paraLines.push(trimmed);
  }

  flushPara();
  flushList();
  return blocks;
}

function isTable(lines: string[]): boolean {
  const nonEmpty = lines.filter((l) => l.trim() !== "");
  if (nonEmpty.length < 2) return false;
  return nonEmpty.every((l) => l.trim().includes("|"));
}

function parseTable(lines: string[]): MdBlock | null {
  const nonEmpty = lines.filter((l) => l.trim() !== "");
  if (nonEmpty.length < 2) return null;

  const parseCells = (row: string) =>
    row
      .split("|")
      .map((c) => c.trim())
      .filter((c) => c !== "");

  const headerLine = nonEmpty[0];
  const headers = parseCells(headerLine);

  const isSeparator = (line: string) =>
    parseCells(line).every((c) => /^[-:]+$/.test(c));

  let dataStart = 1;
  if (nonEmpty.length > 1 && isSeparator(nonEmpty[1])) {
    dataStart = 2;
  }

  const rows = nonEmpty.slice(dataStart).map(parseCells);

  if (headers.length === 0) return null;

  return { type: "table", headers, rows };
}

function RenderBlock({ block }: { block: MdBlock }) {
  switch (block.type) {
    case "hr":
      return <hr className="border-zinc-200 dark:border-zinc-700 my-1" />;

    case "heading": {
      const cls =
        block.level === 1
          ? "font-bold text-zinc-900 dark:text-zinc-100 text-base"
          : block.level === 2
            ? "font-semibold text-zinc-900 dark:text-zinc-100 text-base"
            : "font-semibold text-zinc-900 dark:text-zinc-100 text-sm";
      const Tag = block.level === 1 ? "h2" : block.level === 2 ? "h3" : "h4";
      return (
        <Tag className={cls}>
          <InlineFormat text={block.text} />
        </Tag>
      );
    }

    case "ul":
      return (
        <ul className="space-y-1.5 text-zinc-700 dark:text-zinc-300">
          {block.items.map((item, j) => (
            <li key={j} className="flex gap-2">
              <span className="text-zinc-400 dark:text-zinc-500 mt-1.5 shrink-0">
                <svg className="w-1.5 h-1.5 fill-current" viewBox="0 0 6 6">
                  <circle cx="3" cy="3" r="3" />
                </svg>
              </span>
              <span>
                <InlineFormat text={item} />
              </span>
            </li>
          ))}
        </ul>
      );

    case "ol":
      return (
        <ol className="space-y-1.5 text-zinc-700 dark:text-zinc-300">
          {block.items.map((item, j) => (
            <li key={j} className="flex gap-2">
              <span className="text-zinc-500 dark:text-zinc-400 font-medium tabular-nums shrink-0">
                {j + 1}.
              </span>
              <span>
                <InlineFormat text={item} />
              </span>
            </li>
          ))}
        </ol>
      );

    case "table":
      return (
        <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-700">
          <table className="w-full text-sm" role="table">
            <thead>
              <tr className="bg-zinc-100 dark:bg-zinc-800">
                {block.headers.map((h, j) => (
                  <th
                    key={j}
                    scope="col"
                    className="px-3 py-2 text-left font-semibold text-zinc-900 dark:text-zinc-100 border-b border-zinc-200 dark:border-zinc-700"
                  >
                    <InlineFormat text={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, j) => (
                <tr
                  key={j}
                  className={
                    j % 2 === 0
                      ? "bg-white dark:bg-zinc-900"
                      : "bg-zinc-50 dark:bg-zinc-800/50"
                  }
                >
                  {block.headers.map((_, k) => (
                    <td
                      key={k}
                      className="px-3 py-2 text-zinc-700 dark:text-zinc-300 border-b border-zinc-100 dark:border-zinc-800"
                    >
                      <InlineFormat text={row[k] || ""} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "paragraph":
      return (
        <p className="text-zinc-700 dark:text-zinc-300">
          <InlineFormat text={block.text} />
        </p>
      );

    default:
      return null;
  }
}

function InlineFormat({ text }: { text: string }): ReactNode {
  const parts: ReactNode[] = [];
  const regex = /(\*\*(.+?)\*\*)|(`(.+?)`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    if (match[2]) {
      parts.push(
        <strong key={match.index} className="font-semibold text-zinc-900 dark:text-zinc-100">
          {match[2]}
        </strong>,
      );
    } else if (match[4]) {
      parts.push(
        <code
          key={match.index}
          className="px-1.5 py-0.5 bg-zinc-100 dark:bg-zinc-700 rounded text-xs font-mono"
        >
          {match[4]}
        </code>,
      );
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <>{parts}</>;
}
