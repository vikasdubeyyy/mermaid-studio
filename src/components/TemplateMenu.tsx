import { useEffect, useRef, useState } from "react";
import { TEMPLATES, type DiagramTemplate } from "../lib/templates";

interface TemplateMenuProps {
  onPick: (template: DiagramTemplate) => void;
}

export function TemplateMenu({ onPick }: TemplateMenuProps) {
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
        Templates ▾
      </button>
      {open && (
        <ul className="menu-dropdown" role="menu">
          {TEMPLATES.map((t) => (
            <li key={t.id} role="menuitem">
              <button
                type="button"
                onClick={() => {
                  onPick(t);
                  setOpen(false);
                }}
              >
                {t.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
