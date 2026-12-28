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
const CORNER = 9;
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

export function lavenderConfig(dark: boolean): MermaidConfig {
  const { canvas, ink, muted, line, tints } = dark ? DARK : LIGHT;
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
      defaultRenderer: "elk",
      curve: "linear",
      htmlLabels: true,
      padding: 14,
      nodeSpacing: 46,
      rankSpacing: 58,
      subGraphTitleMargin: { top: 8, bottom: 18 },
      wrappingWidth: 260,
    },
    elk: { nodePlacementStrategy: "NETWORK_SIMPLEX" },
    // Font rules go here rather than in the post-processing so that Mermaid
    // measures labels with them and sizes each box to fit. Node text takes no
    // colour here, so a `classDef` or `style` colour in the source still applies.
    themeCSS: `
      p { font-family: ${SANS}; font-size: 14px; font-weight: 600; letter-spacing: -0.01em; line-height: 1.65; text-align: left; }
      small { font-family: ${MONO}; font-size: 10.6px; font-weight: 400; color: ${muted}; }
      .cluster-label p { font-family: ${MONO}; font-size: 11.2px; font-weight: 400; letter-spacing: 0.07em; text-transform: uppercase; color: ${muted}; }
      .edgeLabel p { font-family: ${MONO}; font-size: 10.6px; font-weight: 400; color: ${muted}; text-align: center; padding: 1px 8px; border-radius: 6px; }
    `,
  };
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
  for (const el of root.querySelectorAll<HTMLElement>(selector)) {
    if (!el.closest<HTMLElement>("[style*='color:']:not(div)")) el.style.setProperty("color", color, "important");
  }
}

/** Whether a fill written in the diagram source is light enough to need dark text. */
function isLight(shape: SVGElement): boolean {
  const rgb = getComputedStyle(shape).fill.match(/\d+(\.\d+)?/g)?.map(Number);
  return !!rgb && 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2] > 150;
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
    if (label && tint.accent) tintText(label, "p", tint.accent);
    return { box, tint };
  });
}

function styleNodes(svg: SVGSVGElement, panels: Panel[], palette: Palette): void {
  for (const node of svg.querySelectorAll<SVGGElement>("g.node")) {
    const box = boxIn(node, svg);
    const tint = tintAt(panels, { x: box.x + box.width / 2, y: box.y + box.height / 2 }) ?? palette.loose;
    let lightFill = false;
    for (const shape of node.querySelectorAll<SVGElement>(
      ":scope > rect, :scope > circle, :scope > ellipse, :scope > polygon, :scope > path, :scope > g:not(.label) > *",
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
    const coloured = /(^|;)\s*color\s*:/.test(node.querySelector(":scope > g.label")?.getAttribute("style") ?? "");
    if (coloured) {
      // The source chose a text colour: the second line is a softer shade of it.
      for (const small of node.querySelectorAll<HTMLElement>("small")) {
        small.style.color = "inherit";
        small.style.opacity = "0.75";
      }
    } else if (palette === DARK && lightFill) {
      // In the dark, a light fill from the source would swallow the pale text.
      tintText(node, "p", LIGHT.ink);
      for (const small of node.querySelectorAll<HTMLElement>("small")) small.style.color = LIGHT.muted;
    } else if (tint.accent) {
      tintText(node, "small", tint.accent);
    }
  }
}

function readPoints(path: SVGPathElement): Point[] {
  try {
    return JSON.parse(atob(path.getAttribute("data-points") ?? "")) as Point[];
  } catch {
    return [];
  }
}

function roundedPath(points: Point[]): string {
  const toward = (from: Point, to: Point, d: number) => {
    const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
    return { x: from.x + ((to.x - from.x) / length) * d, y: from.y + ((to.y - from.y) / length) * d };
  };
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [prev, p, next] = [points[i - 1], points[i], points[i + 1]];
    const r = Math.min(
      CORNER,
      Math.hypot(p.x - prev.x, p.y - prev.y) / 2,
      Math.hypot(next.x - p.x, next.y - p.y) / 2,
    );
    const a = toward(p, prev, r);
    const b = toward(p, next, r);
    d += ` L${a.x},${a.y} Q${p.x},${p.y} ${b.x},${b.y}`;
  }
  const last = points[points.length - 1];
  return `${d} L${last.x},${last.y}`;
}

function styleEdges(svg: SVGSVGElement, panels: Panel[], { line, canvas }: Palette): void {
  // ELK routes at right angles; only the corners need softening.
  for (const path of svg.querySelectorAll<SVGPathElement>("g.edgePaths path[data-points]")) {
    const points = readPoints(path);
    if (points.length > 1) path.setAttribute("d", roundedPath(points));
  }

  for (const path of svg.querySelectorAll<SVGPathElement>("g.edgePaths path")) {
    const dotted = path.classList.contains("edge-pattern-dotted");
    const thick = path.classList.contains("edge-thickness-thick");
    paint(path, {
      stroke: line,
      "stroke-width": thick ? "2.4px" : "1.3px",
      "stroke-dasharray": dotted ? "2.5 4.5" : "none",
      fill: "none",
    });
  }
  for (const marker of svg.querySelectorAll<SVGMarkerElement>("marker")) {
    marker.setAttribute("markerWidth", String(Number(marker.getAttribute("markerWidth") ?? 8) * 0.85));
    marker.setAttribute("markerHeight", String(Number(marker.getAttribute("markerHeight") ?? 8) * 0.85));
    for (const shape of marker.querySelectorAll<SVGElement>("path, circle")) {
      shape.style.setProperty("fill", line, "important");
      shape.style.setProperty("stroke", line, "important");
    }
  }

  // A label cuts the line, so its backing takes the colour of whatever is behind it.
  for (const label of svg.querySelectorAll<SVGGElement>("g.edgeLabel")) {
    if (!label.textContent?.trim()) continue;
    const box = boxIn(label, svg);
    const fill = tintAt(panels, { x: box.x + box.width / 2, y: box.y + box.height / 2 })?.panel ?? canvas;
    for (const el of label.querySelectorAll<HTMLElement>(".labelBkg, span.edgeLabel, p")) {
      el.style.setProperty("background-color", el.tagName === "P" ? fill : "transparent", "important");
    }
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
  fonts.textContent = fontCss;
  svg.prepend(fonts);
}
