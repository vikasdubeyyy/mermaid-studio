// What the lavender theme needs beyond Mermaid itself: its fonts and the ELK
// layout. Loaded on first use, so other themes don't pay for them.
import elkLayouts from "@mermaid-js/layout-elk";
import mermaid from "mermaid";
import sans from "@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2?inline";
import mono from "@fontsource-variable/martian-mono/files/martian-mono-latin-wght-normal.woff2?inline";
import { MONO_FAMILY, SANS_FAMILY } from "./lavenderFamilies";

const FACES = [
  { family: SANS_FAMILY, data: sans, weight: "100 900" },
  { family: MONO_FAMILY, data: mono, weight: "100 800" },
];

/** Travels inside each SVG, so an exported file doesn't depend on installed fonts. */
export const fontCss = FACES.map(
  (f) => `@font-face{font-family:"${f.family}";font-weight:${f.weight};src:url(${f.data}) format("woff2")}`,
).join("");

export async function install(): Promise<void> {
  mermaid.registerLayoutLoaders(elkLayouts);
  // The fonts must be ready before Mermaid measures any label.
  await Promise.all(
    FACES.map(async (f) => {
      const face = new FontFace(f.family, `url(${f.data})`, { weight: f.weight });
      document.fonts.add(await face.load());
    }),
  );
}
