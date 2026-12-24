import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import type { MermaidTheme, ThemeVariables } from "../types";

const PARAM = "d";

interface SharePayload {
  code: string;
  theme: MermaidTheme;
  vars?: ThemeVariables;
}

export function buildShareUrl(payload: SharePayload): string {
  const encoded = compressToEncodedURIComponent(JSON.stringify(payload));
  const url = new URL(window.location.href);
  url.search = "";
  url.searchParams.set(PARAM, encoded);
  return url.toString();
}

export function readShareFromLocation(): SharePayload | null {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get(PARAM);
  if (!raw) return null;
  try {
    const json = decompressFromEncodedURIComponent(raw);
    if (!json) return null;
    return JSON.parse(json) as SharePayload;
  } catch {
    return null;
  }
}

export function clearShareFromLocation(): void {
  const url = new URL(window.location.href);
  url.searchParams.delete(PARAM);
  window.history.replaceState({}, "", url.toString());
}
