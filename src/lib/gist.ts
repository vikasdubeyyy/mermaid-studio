export interface GistFile {
  filename: string;
  content: string;
}

function extractGistId(input: string): string | null {
  const trimmed = input.trim();
  // Bare id, e.g. "abcdef1234567890"
  if (/^[0-9a-f]{16,}$/i.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    if (!/(^|\.)gist\.github(usercontent)?\.com$/.test(url.hostname)) return null;
    const parts = url.pathname.split("/").filter(Boolean);
    // /{user}/{id} or /{id}
    const id = parts.length >= 2 ? parts[1] : parts[0];
    return id || null;
  } catch {
    return null;
  }
}

const DIAGRAM_EXTENSIONS = /\.(mmd|mermaid|md|txt)$/i;

export async function loadGistDiagram(input: string): Promise<GistFile> {
  const id = extractGistId(input);
  if (!id) throw new Error("That doesn't look like a Gist URL");

  const res = await fetch(`https://api.github.com/gists/${id}`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!res.ok) {
    throw new Error(res.status === 404 ? "Gist not found (must be public)" : `GitHub returned ${res.status}`);
  }
  const data = await res.json();
  const files = Object.values(data.files ?? {}) as { filename: string; content: string }[];
  if (files.length === 0) throw new Error("That Gist has no files");

  const diagramFile = files.find((f) => DIAGRAM_EXTENSIONS.test(f.filename)) ?? files[0];
  return { filename: diagramFile.filename, content: diagramFile.content };
}
