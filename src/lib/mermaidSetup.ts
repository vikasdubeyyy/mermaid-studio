// Mermaid 13 leaves HTML labels and `$$` maths to plugins. Wait for this before rendering.
import mermaid from "mermaid";
import { htmlLabels } from "@mermaid-js/plugin-html-labels";
import { math } from "@mermaid-js/plugin-math";
import type { MermaidTheme } from "../types";

export const mermaidReady = mermaid.registerPlugins([htmlLabels, math]);

/** Mermaid 13 redrew "default" and "dark"; its "classic" pair keeps the earlier look. */
export function mermaidThemeName(theme: Exclude<MermaidTheme, "lavender">) {
  if (theme === "default") return "classic";
  return theme === "dark" ? "classic-dark" : theme;
}
