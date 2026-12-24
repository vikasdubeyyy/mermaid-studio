import { useMemo, useState } from "react";
import type { SavedDiagram } from "../types";

interface SavedDiagramsPanelProps {
  diagrams: SavedDiagram[];
  activeId: string | null;
  onSelect: (diagram: SavedDiagram) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onDuplicate: (id: string) => void;
  open: boolean;
}

export function SavedDiagramsPanel({
  diagrams,
  activeId,
  onSelect,
  onDelete,
  onRename,
  onDuplicate,
  open,
}: SavedDiagramsPanelProps) {
  const [query, setQuery] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return diagrams;
    return diagrams.filter((d) => d.name.toLowerCase().includes(q));
  }, [diagrams, query]);

  if (!open) return null;

  const startRename = (d: SavedDiagram) => {
    setRenamingId(d.id);
    setRenameValue(d.name);
  };

  const commitRename = () => {
    if (renamingId) onRename(renamingId, renameValue.trim() || "Untitled diagram");
    setRenamingId(null);
  };

  return (
    <aside className="sidebar">
      <h2 className="sidebar-title">Saved diagrams</h2>
      {diagrams.length > 0 && (
        <input
          className="sidebar-search"
          type="search"
          placeholder="Search diagrams…"
          aria-label="Search saved diagrams"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      )}
      {diagrams.length === 0 && (
        <div className="sidebar-empty">
          <p>No saved diagrams yet.</p>
          <p className="sidebar-empty-hint">Hit “Save” to keep a copy of what you’re editing.</p>
        </div>
      )}
      {diagrams.length > 0 && filtered.length === 0 && (
        <p className="sidebar-empty-hint">No diagrams match “{query}”.</p>
      )}
      <ul className="sidebar-list">
        {filtered.map((d) => (
          <li
            key={d.id}
            className={`sidebar-item${d.id === activeId ? " active" : ""}`}
            onClick={() => renamingId !== d.id && onSelect(d)}
          >
            <div className="sidebar-item-info">
              {renamingId === d.id ? (
                <input
                  className="sidebar-rename-input"
                  autoFocus
                  value={renameValue}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onBlur={commitRename}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitRename();
                    if (e.key === "Escape") setRenamingId(null);
                  }}
                />
              ) : (
                <span className="sidebar-item-name">{d.name}</span>
              )}
              <span className="sidebar-item-date">{new Date(d.updatedAt).toLocaleString()}</span>
            </div>
            <div className="sidebar-item-actions">
              <button
                className="sidebar-item-btn"
                title="Rename"
                aria-label={`Rename ${d.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  startRename(d);
                }}
              >
                ✎
              </button>
              <button
                className="sidebar-item-btn"
                title="Duplicate"
                aria-label={`Duplicate ${d.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onDuplicate(d.id);
                }}
              >
                ⧉
              </button>
              <button
                className="sidebar-item-btn sidebar-item-delete"
                title="Delete"
                aria-label={`Delete ${d.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(d.id);
                }}
              >
                ✕
              </button>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}
