import { useEffect, useRef, useState } from "react";

export interface ShareMenuAction {
  id: string;
  label: string;
  hint?: string;
  run: () => void;
}

interface ShareMenuProps {
  actions: ShareMenuAction[];
}

export function ShareMenu({ actions }: ShareMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="menu-root" ref={rootRef}>
      <button
        type="button"
        className="btn"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        Share ▾
      </button>
      {open && (
        <ul className="menu-dropdown share-menu-dropdown" role="menu">
          {actions.map((a) => (
            <li key={a.id} role="menuitem">
              <button
                type="button"
                onClick={() => {
                  a.run();
                  setOpen(false);
                }}
              >
                <span>{a.label}</span>
                {a.hint && <span className="share-menu-hint">{a.hint}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
