import type { SavedDiagram } from "../types";

const STORAGE_KEY = "mermaid-studio.diagrams";

export function loadDiagrams(): SavedDiagram[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SavedDiagram[];
  } catch {
    return [];
  }
}

export function persistDiagrams(diagrams: SavedDiagram[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(diagrams));
}

export function upsertDiagram(diagram: SavedDiagram): SavedDiagram[] {
  const diagrams = loadDiagrams();
  const idx = diagrams.findIndex((d) => d.id === diagram.id);
  if (idx >= 0) {
    diagrams[idx] = diagram;
  } else {
    diagrams.unshift(diagram);
  }
  persistDiagrams(diagrams);
  return diagrams;
}

export function deleteDiagram(id: string): SavedDiagram[] {
  const diagrams = loadDiagrams().filter((d) => d.id !== id);
  persistDiagrams(diagrams);
  return diagrams;
}
