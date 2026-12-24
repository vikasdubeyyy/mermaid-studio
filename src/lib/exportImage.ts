import { saveAs } from "file-saver";
import type { ExportOptions } from "../types";
import { serializeSvg, svgToPngBlob } from "./svgToPng";

export function exportSvg(svgEl: SVGSVGElement, filename: string): void {
  const svgString = serializeSvg(svgEl);
  const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  saveAs(blob, `${filename}.svg`);
}

export async function exportPng(svgEl: SVGSVGElement, filename: string, options: ExportOptions): Promise<void> {
  const blob = await svgToPngBlob(svgEl, options);
  saveAs(blob, `${filename}.png`);
}
