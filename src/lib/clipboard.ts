import { serializeSvg, svgToPngBlob } from "./svgToPng";
import type { ExportOptions } from "../types";

export async function copySvgToClipboard(svgEl: SVGSVGElement): Promise<void> {
  const svgString = serializeSvg(svgEl);
  await navigator.clipboard.writeText(svgString);
}

export async function copyPngToClipboard(svgEl: SVGSVGElement, options: ExportOptions): Promise<void> {
  const blob = await svgToPngBlob(svgEl, { ...options, transparentBackground: false });
  await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
}
