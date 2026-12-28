import { useEffect, useRef, useState } from "react";

interface ImportMenuProps {
  onImportFileClick: () => void;
  onLoadGist: (url: string) => Promise<void>;
}

export function ImportMenu({ onImportFileClick, onLoadGist }: ImportMenuProps) {
  const [open, setOpen] = useState(false);
  const [gistUrl, setGistUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const submitGist = async () => {
    if (!gistUrl.trim() || loading) return;
    setLoading(true);
    try {
      await onLoadGist(gistUrl.trim());
      setGistUrl("");
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="menu-root" ref={rootRef}>
      <button type="button" className="btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        Import ▾
      </button>
      {open && (
        <div className="menu-dropdown import-menu-dropdown" role="menu">
          <button
            type="button"
            className="import-menu-file-btn"
            onClick={() => {
              onImportFileClick();
              setOpen(false);
            }}
          >
            From file…
          </button>
          <hr className="theme-editor-divider" />
          <div className="import-menu-gist">
            <span className="import-menu-gist-label">From Gist URL</span>
            <div className="import-menu-gist-row">
              <input
                type="text"
                className="import-menu-gist-input"
                placeholder="https://gist.github.com/…"
                value={gistUrl}
                onChange={(e) => setGistUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && void submitGist()}
              />
              <button type="button" className="btn" disabled={loading} onClick={() => void submitGist()}>
                {loading ? "…" : "Load"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
