// The "lavender" theme: pastel group panels, two-line card nodes and
// right-angled edges (from the ELK layout). Mermaid's theme variables cannot express most of this, so
// `lavenderConfig` sets what must be known before layout (fonts, spacing) and
// `decorateLavender` restyles the rendered SVG. Everything is written into the
// SVG itself, so exports and copies look like the preview.
import type { MermaidConfig } from "mermaid";
import { MONO_FAMILY, SANS_FAMILY } from "./lavenderFamilies";

const SANS = `${SANS_FAMILY}, "Segoe UI", system-ui, sans-serif`;
const MONO = `${MONO_FAMILY}, Consolas, Menlo, monospace`;

const PADDING = 28;
const SVG_NS = "http://www.w3.org/2000/svg";

interface Tint {
  panel: string;
  panelEdge: string;
  card: string;
  cardEdge: string;
  /** Colours the group's label and its cards' second lines, where the mode tints them. */
  accent?: string;
}

interface Palette {
  canvas: string;
  ink: string;
  muted: string;
  line: string;
  /** Blue, pink, lilac, peach, mint, butter. */
  tints: Tint[];
  /** Cards that belong to no group. */
  loose: Tint;
  inset: { color: string; opacity: number };
  cardShadow: string;
}

const LIGHT: Palette = {
  canvas: "#f1ebfb",
  ink: "#16101e",
  muted: "#6c6289",
  line: "#8f83ad",
  tints: [
    { panel: "#dfe5fb", panelEdge: "#c6cff2", card: "#e8ecff", cardEdge: "#b9c3ef" },
    { panel: "#f8dee8", panelEdge: "#edc5d6", card: "#fce8ef", cardEdge: "#e6b3c9" },
    { panel: "#e7defa", panelEdge: "#d2c4f0", card: "#efe8fd", cardEdge: "#c5b3ea" },
    { panel: "#f9e7dc", panelEdge: "#efd0bc", card: "#fdf0e7", cardEdge: "#e8c0a5" },
    { panel: "#dbf0e8", panelEdge: "#bfe0d3", card: "#e7f7f0", cardEdge: "#a9d5c3" },
    { panel: "#f7efd2", panelEdge: "#e8dcab", card: "#fcf6e0", cardEdge: "#dfce8e" },
  ],
  loose: { panel: "#f1ebfb", panelEdge: "#d9cff0", card: "#fbf9ff", cardEdge: "#cbbdeb" },
  inset: { color: "#34165e", opacity: 0.16 },
  cardShadow: "drop-shadow(0 2px 3px rgba(72, 52, 128, 0.16))",
};

const DARK: Palette = {
  canvas: "#17131f",
  ink: "#f4f1fa",
  muted: "#b4abc8",
  line: "#a59bbb",
  tints: [
    { panel: "#222334", panelEdge: "#31334b", card: "#383a53", cardEdge: "#4b4e70", accent: "#97a8ff" },
    { panel: "#2e1f29", panelEdge: "#432d3b", card: "#492f3e", cardEdge: "#644156", accent: "#e893b6" },
    { panel: "#27213a", panelEdge: "#393053", card: "#3c3357", cardEdge: "#524678", accent: "#bda4f7" },
    { panel: "#2c2421", panelEdge: "#40342e", card: "#453731", cardEdge: "#5f4b42", accent: "#eaad82" },
    { panel: "#1c2a29", panelEdge: "#2a3f3c", card: "#2b4341", cardEdge: "#3b5c58", accent: "#83d3b7" },
    { panel: "#2a2720", panelEdge: "#3e392c", card: "#433e2f", cardEdge: "#5c5540", accent: "#dcc977" },
  ],
  loose: { panel: "#17131f", panelEdge: "#342c47", card: "#2a2438", cardEdge: "#453b5e" },
  inset: { color: "#000000", opacity: 0.55 },
  cardShadow: "drop-shadow(0 2px 3px rgba(0, 0, 0, 0.45))",
};

// The `elk` keys come from @mermaid-js/layout-elk, so Mermaid's own type does not list them.
type LavenderConfig = MermaidConfig & { elk: { nodePlacementStrategy: string } };

export function lavenderConfig(dark: boolean): LavenderConfig {
  const { canvas, ink, line, tints } = dark ? DARK : LIGHT;
  return {
    theme: "base",
    themeVariables: {
      darkMode: dark,
      fontFamily: SANS,
      fontSize: "13px",
      background: canvas,
      primaryColor: tints[2].card,
      primaryTextColor: ink,
      primaryBorderColor: tints[2].cardEdge,
      secondaryColor: tints[1].card,
      tertiaryColor: tints[0].card,
      lineColor: line,
      textColor: ink,
      edgeLabelBackground: canvas,
    },
    flowchart: {
      layout: "elk",
      curve: "rounded",
      padding: 14,
      minNodeWidth: 0,
      nodeSpacing: 46,
      rankSpacing: 36,
      subGraphTitleMargin: { top: 8, bottom: 18 },
      wrappingWidth: 260,
    },
    elk: { nodePlacementStrategy: "NETWORK_SIMPLEX" },
  };
}

/**
 * Label typography. Mermaid measures labels in the page to size each box, so
 * these rules must be on the page while it renders, and inside the SVG after.
 */
function labelCss(scope: string, { muted }: Palette): string {
  const label = `${scope} .html-label`;
  return `
    ${label} { font-family: ${SANS} !important; font-size: 14px !important; font-weight: 600 !important; letter-spacing: -0.01em; line-height: 1.65 !important; text-align: left !important; }
    ${label} small { font-family: ${MONO}; font-size: 10.6px; font-weight: 400; color: ${muted}; }
    ${scope} .cluster-label .html-label { font-family: ${MONO} !important; font-size: 11.2px !important; font-weight: 400 !important; letter-spacing: 0.07em; text-transform: uppercase; }
    ${label}.edgeLabel { font-family: ${MONO} !important; font-size: 10.6px !important; font-weight: 400 !important; text-align: center !important; padding: 1px 8px; }
  `;
}

/** Puts the label rules on the page for a lavender render, or takes them off (null). */
export function setLabelStyles(dark: boolean | null): void {
  const existing = document.getElementById("lavender-labels");
  if (dark === null) return existing?.remove();
  const style = existing ?? document.head.appendChild(document.createElement("style"));
  style.id = "lavender-labels";
  style.textContent = labelCss("", dark ? DARK : LIGHT);
}

let assets: Promise<string> | undefined;

/** Loads the fonts and layout once; resolves to the CSS each SVG carries. */
export function loadLavender(): Promise<string> {
  assets ??= import("./lavenderAssets").then(
    async (module) => {
      await module.install();
      return module.fontCss;
    },
  );
  // A failed download shouldn't stick for the rest of the session.
  assets.catch(() => (assets = undefined));
  return assets;
}

/**
 * Marks the text after a label's first line break as its secondary line. A tag
 * is used because Chrome sizes `::first-line` boxes wrongly.
 */
export function prepareLavender(code: string): string {
  if (!/^\s*(?:flowchart|graph)\b/m.test(code)) return code;
  // Quoted labels may hold brackets, as in "Title<br/>[main.py]"; unquoted ones can't.
  return code
    .replace(/([[({|]")([^"\n]*?)<br\s*\/?>([^"\n]*)(")/g, "$1$2<br/><small>$3</small>$4")
    .replace(/(\[)([^"[\]\n]*?)<br\s*\/?>([^"[\]\n]*)(\])/g, "$1$2<br/><small>$3</small>$4");
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Point {
  x: number;
  y: number;
}

/** An element's bounding box in the coordinate system of `space`. */
function boxIn(el: SVGGraphicsElement, space: SVGGraphicsElement): Box {
  const from = el.getScreenCTM();
  const to = space.getScreenCTM();
  const b = el.getBBox();
  if (!from || !to) return b;
  const m = to.inverse().multiply(from);
  const a = new DOMPoint(b.x, b.y).matrixTransform(m);
  const z = new DOMPoint(b.x + b.width, b.y + b.height).matrixTransform(m);
  return { x: a.x, y: a.y, width: z.x - a.x, height: z.y - a.y };
}

function contains(box: Box, p: Point): boolean {
  return p.x >= box.x && p.x <= box.x + box.width && p.y >= box.y && p.y <= box.y + box.height;
}

/** Sets a style unless the diagram source (style / classDef) already did. */
function paint(el: SVGElement, styles: Record<string, string>): void {
  const authored = el.getAttribute("style") ?? "";
  for (const [name, value] of Object.entries(styles)) {
    // The source's own colours arrive as a style or as a plain attribute; theme ones use var().
    const attribute = el.getAttribute(name);
    if (attribute && attribute !== "none" && !attribute.startsWith("var(")) continue;
    if (!new RegExp(`(^|;)\\s*${name}\\s*:`).test(authored)) el.style.setProperty(name, value, "important");
  }
}

interface Panel {
  box: Box;
  tint: Tint;
}

/** The innermost group panel around a point, in root SVG coordinates. */
function tintAt(panels: Panel[], p: Point): Tint | undefined {
  let best: Panel | undefined;
  for (const panel of panels) {
    if (contains(panel.box, p) && (!best || panel.box.width * panel.box.height < best.box.width * best.box.height)) {
      best = panel;
    }
  }
  return best?.tint;
}

/** A soft shadow just inside a panel's top edge. */
function addInsetShadow(svg: SVGSVGElement, { color, opacity }: Palette["inset"]): string {
  const id = `${svg.id}-inset`;
  const holder = document.createElementNS(SVG_NS, "defs");
  holder.innerHTML = `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
    <feFlood flood-color="${color}" flood-opacity="${opacity}"/>
    <feComposite operator="out" in2="SourceAlpha"/>
    <feGaussianBlur stdDeviation="4"/>
    <feOffset dx="1" dy="3"/>
    <feComposite operator="in" in2="SourceAlpha"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode/></feMerge>
  </filter>`;
  svg.prepend(holder);
  return `url(#${id})`;
}

/** Colours label text, leaving anything the diagram source coloured itself. */
function tintText(root: Element, selector: string, color: string): void {
  for (const el of root.querySelectorAll<HTMLElement>(selector)) el.style.setProperty("color", color, "important");
}

/** Whether a fill written in the diagram source is light enough to need dark text. */
function isLight(shape: SVGElement): boolean {
  const rgb = getComputedStyle(shape).fill.match(/\d+(\.\d+)?/g)?.map(Number);
  return !!rgb && 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2] > 150;
}

/**
 * Mermaid measures a group title outside its group, so without the capitals and
 * spacing it is drawn with. Widen its box to the text as drawn.
 */
function fitGroupTitle(label: SVGGElement): void {
  const holder = label.querySelector("foreignObject");
  const text = holder?.querySelector<HTMLElement>(".html-label");
  if (!holder || !text) return;
  text.style.whiteSpace = "nowrap";
  text.style.maxWidth = "none";
  holder.setAttribute("width", String(Math.ceil(text.scrollWidth) + 1));
}

function stylePanels(svg: SVGSVGElement, palette: Palette): Panel[] {
  const shadow = addInsetShadow(svg, palette.inset);
  const clusters = [...svg.querySelectorAll<SVGGElement>("g.cluster")]
    .map((g) => ({ g, rect: g.querySelector<SVGRectElement>(":scope > rect") }))
    .filter((c): c is { g: SVGGElement; rect: SVGRectElement } => c.rect !== null)
    .map((c) => ({ ...c, box: boxIn(c.rect, svg) }))
    .sort((a, b) => a.box.y - b.box.y || a.box.x - b.box.x);

  return clusters.map(({ g, rect, box }, i) => {
    const tint = palette.tints[i % palette.tints.length];
    rect.setAttribute("rx", "20");
    rect.setAttribute("ry", "20");
    rect.style.filter = shadow;
    paint(rect, { fill: tint.panel, stroke: tint.panelEdge, "stroke-width": "1px" });
    const label = g.querySelector<SVGGElement>(":scope > .cluster-label");
    label?.setAttribute("transform", `translate(${rect.x.baseVal.value + 16}, ${rect.y.baseVal.value + 10})`);
    if (label) {
      tintText(label, ".html-label", tint.accent ?? palette.muted);
      fitGroupTitle(label);
    }
    return { box, tint };
  });
}

function styleNodes(svg: SVGSVGElement, panels: Panel[], palette: Palette): void {
  for (const node of svg.querySelectorAll<SVGGElement>("g.node")) {
    const box = boxIn(node, svg);
    const tint = tintAt(panels, { x: box.x + box.width / 2, y: box.y + box.height / 2 }) ?? palette.loose;
    let lightFill = false;
    for (const shape of node.querySelectorAll<SVGElement>(
      ":scope > rect, :scope > circle, :scope > ellipse, :scope > polygon, :scope > path, :scope > g:not(:has(foreignObject)) > *",
    )) {
      if (shape.tagName === "rect") {
        const round = Math.max(10, Number(shape.getAttribute("rx")) || 0);
        shape.setAttribute("rx", String(round));
        shape.setAttribute("ry", String(round));
      }
      paint(shape, { fill: tint.card, stroke: tint.cardEdge, "stroke-width": "1px" });
      shape.style.filter = palette.cardShadow;
      lightFill ||= isLight(shape);
    }
    // A `color:` from the source (style / classDef) wins over the theme.
    const chosen = node.querySelector("g[fill]:has(foreignObject)")?.getAttribute("fill");
    const coloured = !!chosen && !chosen.startsWith("var(");
    if (coloured) {
      // The second line is a softer shade of the chosen colour.
      tintText(node, ".html-label", chosen);
      for (const small of node.querySelectorAll<HTMLElement>("small")) {
        small.style.color = "inherit";
        small.style.opacity = "0.75";
      }
    } else if (palette === DARK && lightFill) {
      // In the dark, a light fill from the source would swallow the pale text.
      tintText(node, ".html-label", LIGHT.ink);
      for (const small of node.querySelectorAll<HTMLElement>("small")) small.style.color = LIGHT.muted;
    } else if (tint.accent) {
      tintText(node, "small", tint.accent);
    }
  }
}

function styleEdges(svg: SVGSVGElement, panels: Panel[], { line, canvas, muted }: Palette): void {
  for (const edge of svg.querySelectorAll<SVGGElement>("g.edgePaths g.edge")) {
    const dotted = edge.classList.contains("edge-pattern-dotted");
    const thick = edge.classList.contains("edge-thickness-thick");
    for (const path of edge.querySelectorAll<SVGPathElement>(":scope > path:not(.marker)")) {
      paint(path, {
        stroke: line,
        "stroke-width": thick ? "2.4px" : "1.3px",
        "stroke-dasharray": dotted ? "2.5 4.5" : "none",
        fill: "none",
      });
    }
    for (const head of edge.querySelectorAll<SVGElement>(":scope > .marker")) {
      // Filled heads take the line colour; open ones keep their empty middle.
      paint(head, head.getAttribute("fill") === "none" ? { stroke: line } : { fill: line });
    }
  }

  // A label cuts the line, so its backing takes the colour of whatever is behind it.
  for (const label of svg.querySelectorAll<SVGGElement>("g.edgeLabel")) {
    if (!label.textContent?.trim()) continue;
    const box = boxIn(label, svg);
    const fill = tintAt(panels, { x: box.x + box.width / 2, y: box.y + box.height / 2 })?.panel ?? canvas;
    const backing = label.querySelector<SVGRectElement>(":scope > rect");
    if (backing) paint(backing, { fill, stroke: "none" });
    tintText(label, ".html-label", muted);
  }
}

function addCanvas(svg: SVGSVGElement, fill: string): void {
  const vb = svg.viewBox.baseVal;
  const box = {
    x: vb.x - PADDING,
    y: vb.y - PADDING,
    width: vb.width + PADDING * 2,
    height: vb.height + PADDING * 2,
  };
  svg.setAttribute("viewBox", `${box.x} ${box.y} ${box.width} ${box.height}`);
  if (svg.style.maxWidth) svg.style.maxWidth = `${box.width}px`;

  const canvas = document.createElementNS(SVG_NS, "rect");
  for (const [name, value] of Object.entries(box)) canvas.setAttribute(name, String(value));
  canvas.setAttribute("fill", fill);
  canvas.setAttribute("data-canvas", "");
  svg.prepend(canvas);
}

/** Restyles a rendered diagram in place. The SVG must be attached to the page. */
export function decorateLavender(svg: SVGSVGElement, fontCss: string, dark: boolean): void {
  const palette = dark ? DARK : LIGHT;
  if (svg.getAttribute("aria-roledescription")?.startsWith("flowchart")) {
    const panels = stylePanels(svg, palette);
    styleNodes(svg, panels, palette);
    styleEdges(svg, panels, palette);
  }
  addCanvas(svg, palette.canvas);
  const fonts = document.createElementNS(SVG_NS, "style");
  fonts.textContent = fontCss + labelCss(`#${svg.id}`, palette);
  svg.prepend(fonts);
}
