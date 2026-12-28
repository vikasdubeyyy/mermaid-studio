import type { MermaidTheme } from "../types";

// mermaid.ink is a free public rendering service — building one of these
// URLs sends the diagram source to mermaid.ink's servers so they can
// render and host the image.
function toBase64Url(json: string): string {
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function encodePayload(code: string, theme: MermaidTheme): string {
  return toBase64Url(JSON.stringify({ code, mermaid: { theme: theme === "lavender" ? "neutral" : theme } }));
}

export function buildMermaidInkImageUrl(code: string, theme: MermaidTheme): string {
  return `https://mermaid.ink/img/${encodePayload(code, theme)}?type=png`;
}

export function buildMermaidInkSvgUrl(code: string, theme: MermaidTheme): string {
  return `https://mermaid.ink/svg/${encodePayload(code, theme)}`;
}

export function buildMermaidInkMarkdown(code: string, theme: MermaidTheme, altText: string): string {
  return `![${altText}](${buildMermaidInkImageUrl(code, theme)})`;
}
