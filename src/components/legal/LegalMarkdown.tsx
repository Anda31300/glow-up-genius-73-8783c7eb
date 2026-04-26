import { useMemo } from "react";

/**
 * Mini-parser markdown sans dépendance externe.
 * Couvre la syntaxe utilisée dans docs/legal/*.md :
 *   h1-h5, p, ul, ol, li, strong, em, code, blockquote, hr, link, table.
 * Inputs sont des fichiers locaux contrôlés ⇒ pas de risque XSS injection,
 * mais on échappe quand même les caractères HTML résiduels par sécurité.
 */

const escapeHtml = (s: string): string =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const renderInline = (text: string): string => {
  let out = escapeHtml(text);
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label: string, href: string) => {
    const safeHref = href.startsWith("http") || href.startsWith("/") || href.startsWith("mailto:") || href.startsWith("#")
      ? href
      : "#";
    const external = safeHref.startsWith("http");
    const target = external ? ' target="_blank" rel="noopener noreferrer"' : "";
    return `<a href="${safeHref}" class="text-primary underline underline-offset-2 hover:text-primary/80"${target}>${label}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-foreground">$1</strong>');
  out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em class="italic">$2</em>');
  out = out.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">$1</code>');
  return out;
};

interface Block {
  type: "h1" | "h2" | "h3" | "h4" | "h5" | "p" | "ul" | "ol" | "hr" | "blockquote" | "table";
  content?: string;
  items?: string[];
  table?: { headers: string[]; rows: string[][] };
}

const parseTable = (lines: string[], start: number): { block: Block; next: number } | null => {
  if (start + 1 >= lines.length) return null;
  if (!/^\s*\|/.test(lines[start]) || !/^\s*\|[\s:|-]+\|\s*$/.test(lines[start + 1])) return null;

  const splitRow = (l: string): string[] =>
    l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

  const headers = splitRow(lines[start]);
  const rows: string[][] = [];
  let i = start + 2;
  while (i < lines.length && /^\s*\|/.test(lines[i])) {
    rows.push(splitRow(lines[i]));
    i++;
  }
  return { block: { type: "table", table: { headers, rows } }, next: i };
};

const parseBlocks = (md: string): Block[] => {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    const tableResult = parseTable(lines, i);
    if (tableResult) {
      blocks.push(tableResult.block);
      i = tableResult.next;
      continue;
    }

    const hMatch = line.match(/^(#{1,5})\s+(.*)$/);
    if (hMatch) {
      const level = hMatch[1].length as 1 | 2 | 3 | 4 | 5;
      blocks.push({ type: `h${level}` as Block["type"], content: hMatch[2] });
      i++;
      continue;
    }

    if (/^[-*_]{3,}\s*$/.test(line)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    if (/^>\s/.test(line)) {
      const buf: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^>\s?/, ""));
        i++;
      }
      blocks.push({ type: "blockquote", content: buf.join(" ") });
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    const pBuf: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,5})\s/.test(lines[i]) && !/^[-*]\s/.test(lines[i]) && !/^\d+\.\s/.test(lines[i]) && !/^>\s/.test(lines[i]) && !/^[-*_]{3,}\s*$/.test(lines[i]) && !/^\s*\|/.test(lines[i])) {
      pBuf.push(lines[i]);
      i++;
    }
    if (pBuf.length) blocks.push({ type: "p", content: pBuf.join(" ") });
  }

  return blocks;
};

const blocksToHtml = (blocks: Block[]): string => {
  return blocks.map((b) => {
    switch (b.type) {
      case "h1":
        return `<h1 class="text-3xl font-heading font-bold tracking-tight mt-2 mb-6">${renderInline(b.content!)}</h1>`;
      case "h2":
        return `<h2 class="text-2xl font-heading font-semibold tracking-tight mt-10 mb-4 pb-2 border-b border-border">${renderInline(b.content!)}</h2>`;
      case "h3":
        return `<h3 class="text-lg font-semibold mt-6 mb-3 text-foreground">${renderInline(b.content!)}</h3>`;
      case "h4":
        return `<h4 class="text-base font-semibold mt-4 mb-2 text-foreground">${renderInline(b.content!)}</h4>`;
      case "h5":
        return `<h5 class="text-sm font-semibold mt-3 mb-1 text-foreground">${renderInline(b.content!)}</h5>`;
      case "p":
        return `<p class="text-sm leading-relaxed text-muted-foreground my-3">${renderInline(b.content!)}</p>`;
      case "ul":
        return `<ul class="list-disc pl-6 space-y-1.5 my-3 text-sm text-muted-foreground">${b.items!.map((it) => `<li>${renderInline(it)}</li>`).join("")}</ul>`;
      case "ol":
        return `<ol class="list-decimal pl-6 space-y-1.5 my-3 text-sm text-muted-foreground">${b.items!.map((it) => `<li>${renderInline(it)}</li>`).join("")}</ol>`;
      case "blockquote":
        return `<blockquote class="border-l-4 border-primary/40 bg-primary/5 pl-4 py-2 my-4 text-sm italic text-foreground/80 rounded-r">${renderInline(b.content!)}</blockquote>`;
      case "hr":
        return `<hr class="my-8 border-border" />`;
      case "table": {
        const t = b.table!;
        const head = `<thead><tr class="border-b border-border">${t.headers.map((h) => `<th class="text-left text-xs font-semibold uppercase tracking-wide text-foreground py-2 px-3">${renderInline(h)}</th>`).join("")}</tr></thead>`;
        const body = `<tbody>${t.rows.map((r) => `<tr class="border-b border-border/50 hover:bg-muted/30 transition-colors">${r.map((c) => `<td class="py-2 px-3 text-xs text-muted-foreground align-top">${renderInline(c)}</td>`).join("")}</tr>`).join("")}</tbody>`;
        return `<div class="overflow-x-auto my-4 rounded-lg border border-border"><table class="w-full text-sm">${head}${body}</table></div>`;
      }
      default:
        return "";
    }
  }).join("");
};

interface LegalMarkdownProps {
  content: string;
}

const LegalMarkdown = ({ content }: LegalMarkdownProps) => {
  const html = useMemo(() => blocksToHtml(parseBlocks(content)), [content]);
  return (
    <div
      className="legal-prose"
      // Source = fichier .md local en lecture seule (Vite ?raw). Pas d'input utilisateur.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export default LegalMarkdown;
