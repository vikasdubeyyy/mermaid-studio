import type { ExportOptions } from "../types";

function serializeSvg(svgEl: SVGSVGElement, transparent = false): string {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  if (transparent) clone.querySelector(":scope > rect[data-canvas]")?.remove();
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  return new XMLSerializer().serializeToString(clone);
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

// Chrome taints the canvas when an SVG containing <foreignObject> (which
// Mermaid uses for flowchart/HTML labels) is loaded via a blob: URL and
// drawn to canvas — canvas.toBlob() then throws SecurityError. A base64
// data: URI avoids the taint.
function svgToDataUri(svgString: string): string {
  return `data:image/svg+xml;charset=utf-8;base64,${utf8ToBase64(svgString)}`;
}

export { serializeSvg };

function resolveTargetSize(
  intrinsicWidth: number,
  intrinsicHeight: number,
  options: Pick<ExportOptions, "sizeMode" | "scale" | "width" | "height">,
): { width: number; height: number } {
  if (options.sizeMode === "width" && options.width > 0) {
    return { width: options.width, height: intrinsicHeight * (options.width / intrinsicWidth) };
  }
  if (options.sizeMode === "height" && options.height > 0) {
    return { width: intrinsicWidth * (options.height / intrinsicHeight), height: options.height };
  }
  return { width: intrinsicWidth * options.scale, height: intrinsicHeight * options.scale };
}

export function svgToPngBlob(
  svgEl: SVGSVGElement,
  options: Pick<ExportOptions, "sizeMode" | "scale" | "width" | "height" | "transparentBackground">,
): Promise<Blob> {
  const svgString = serializeSvg(svgEl, options.transparentBackground);
  const dataUri = svgToDataUri(svgString);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const bbox = svgEl.getBoundingClientRect();
      const intrinsicWidth = svgEl.viewBox.baseVal.width || bbox.width || img.width;
      const intrinsicHeight = svgEl.viewBox.baseVal.height || bbox.height || img.height;
      const { width: targetWidth, height: targetHeight } = resolveTargetSize(
        intrinsicWidth,
        intrinsicHeight,
        options,
      );

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(targetWidth));
      canvas.height = Math.max(1, Math.round(targetHeight));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas not supported"));
        return;
      }
      if (!options.transparentBackground) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.scale(canvas.width / intrinsicWidth, canvas.height / intrinsicHeight);
      ctx.drawImage(img, 0, 0, intrinsicWidth, intrinsicHeight);

      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to create PNG blob"));
      }, "image/png");
    };
    img.onerror = () => reject(new Error("Failed to load SVG for PNG conversion"));
    img.src = dataUri;
  });
}
