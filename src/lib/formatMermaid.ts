const INDENT_UNIT = "    ";

const BLOCK_OPENERS = /^(subgraph|loop|alt|opt|par|critical|rect|box|and)\b/i;
const BLOCK_ELSE = /^(else|and)\b/i;
const BLOCK_CLOSER = /^end\b/i;

// Diagram types where leading whitespace is semantically meaningful
// (defines hierarchy/nesting) — never touch indentation for these.
const WHITESPACE_SENSITIVE = /^(mindmap|journey)\b/i;

function collapseBlankLines(lines: string[]): string[] {
  const out: string[] = [];
  let blankRun = 0;
  for (const line of lines) {
    if (line.trim() === "") {
      blankRun++;
      if (blankRun <= 1 && out.length > 0) out.push("");
      continue;
    }
    blankRun = 0;
    out.push(line);
  }
  while (out.length > 0 && out[out.length - 1] === "") out.pop();
  return out;
}

export function formatMermaid(source: string): string {
  const rawLines = source.replace(/\r\n/g, "\n").split("\n");
  const firstLine = rawLines.find((l) => l.trim() !== "")?.trim() ?? "";

  if (WHITESPACE_SENSITIVE.test(firstLine)) {
    const cleaned = collapseBlankLines(rawLines.map((l) => l.replace(/\s+$/, "")));
    return cleaned.join("\n") + "\n";
  }

  const trimmed = collapseBlankLines(rawLines).map((l) => l.trim());
  const out: string[] = [];
  let depth = 0;

  for (const line of trimmed) {
    if (line === "") {
      out.push("");
      continue;
    }

    const closesBraceOnly = line.startsWith("}");
    if (BLOCK_CLOSER.test(line) || closesBraceOnly) {
      depth = Math.max(0, depth - 1);
    }

    const isElse = BLOCK_ELSE.test(line);
    const lineDepth = isElse ? Math.max(0, depth - 1) : depth;
    out.push(INDENT_UNIT.repeat(lineDepth) + line);

    const opensBraceOnly = line.endsWith("{");
    if (BLOCK_OPENERS.test(line) || opensBraceOnly) {
      depth++;
    }
  }

  return out.join("\n") + "\n";
}
