import type { MermaidTheme } from "../types";
import type { DiagramTemplate } from "../lib/templates";
import { TemplateMenu } from "./TemplateMenu";
import { ImportMenu } from "./ImportMenu";
import { ShareMenu, type ShareMenuAction } from "./ShareMenu";
import { IconClipboard, IconImage, IconLayoutColumns, IconMoon, IconPalette, IconSidebar, IconSun } from "./Icons";

interface ToolbarProps {
  mermaidTheme: MermaidTheme;
  onMermaidThemeChange: (theme: MermaidTheme) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  editorCollapsed: boolean;
  onToggleEditorCollapsed: () => void;
  onExportPng: () => void;
  onExportSvg: () => void;
  onCopyPng: () => void;
  onCopySvg: () => void;
  onNew: () => void;
  onSave: () => void;
  onFormat: () => void;
  shareActions: ShareMenuAction[];
  onImportClick: () => void;
  onLoadGist: (url: string) => Promise<void>;
  onPickTemplate: (template: DiagramTemplate) => void;
  onToggleThemeEditor: () => void;
  diagramName: string;
  onDiagramNameChange: (name: string) => void;
  onToggleSidebar: () => void;
}

const MERMAID_THEMES: MermaidTheme[] = ["default", "dark", "forest", "neutral", "base", "lavender"];

function BrandMark() {
  return (
    <svg
      className="brand-mark"
      width="22"
      height="22"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="7" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
      <circle cx="25" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
      <circle cx="16" cy="25" r="4" stroke="currentColor" strokeWidth="2" />
      <path
        d="M10.3 10.6 14 21M21.7 10.6 18 21M11 8h10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Toolbar({
  mermaidTheme,
  onMermaidThemeChange,
  darkMode,
  onToggleDarkMode,
  editorCollapsed,
  onToggleEditorCollapsed,
  onExportPng,
  onExportSvg,
  onCopyPng,
  onCopySvg,
  onNew,
  onSave,
  onFormat,
  shareActions,
  onImportClick,
  onLoadGist,
  onPickTemplate,
  onToggleThemeEditor,
  diagramName,
  onDiagramNameChange,
  onToggleSidebar,
}: ToolbarProps) {
  return (
    <header className="toolbar">
      <button
        className="icon-btn"
        aria-label="Toggle saved diagrams"
        title="Toggle saved diagrams"
        onClick={onToggleSidebar}
      >
        <IconSidebar />
      </button>
      <button
        className="icon-btn"
        aria-label={editorCollapsed ? "Show code editor" : "Hide code editor"}
        title={editorCollapsed ? "Show code editor" : "Hide code editor"}
        aria-pressed={editorCollapsed}
        onClick={onToggleEditorCollapsed}
      >
        <IconLayoutColumns />
      </button>

      <div className="brand">
        <BrandMark />
        <span className="brand-name">Mermaid Studio</span>
      </div>

      <input
        className="diagram-name-input"
        value={diagramName}
        onChange={(e) => onDiagramNameChange(e.target.value)}
        placeholder="Untitled diagram"
        aria-label="Diagram name"
      />

      <div className="toolbar-divider" aria-hidden="true" />

      <div className="toolbar-group">
        <TemplateMenu onPick={onPickTemplate} />
        <button className="btn" onClick={onNew}>
          New
        </button>
        <ImportMenu onImportFileClick={onImportClick} onLoadGist={onLoadGist} />
        <button className="btn" onClick={onFormat}>
          Format
        </button>
      </div>

      <div className="toolbar-spacer" />

      <label className="toolbar-field">
        <span>Theme</span>
        <select
          value={mermaidTheme}
          onChange={(e) => onMermaidThemeChange(e.target.value as MermaidTheme)}
          aria-label="Mermaid diagram theme"
        >
          {MERMAID_THEMES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>

      <button
        className="icon-btn"
        aria-label="Customize colors and export options"
        title="Customize"
        onClick={onToggleThemeEditor}
      >
        <IconPalette />
      </button>

      <div className="toolbar-divider" aria-hidden="true" />

      <div className="toolbar-group">
        <ShareMenu actions={shareActions} />
        <button className="btn" onClick={onExportSvg}>
          SVG
        </button>
        <button className="btn" onClick={onExportPng}>
          PNG
        </button>
        <button className="icon-btn" aria-label="Copy SVG to clipboard" title="Copy SVG" onClick={onCopySvg}>
          <IconClipboard />
        </button>
        <button className="icon-btn" aria-label="Copy PNG to clipboard" title="Copy PNG" onClick={onCopyPng}>
          <IconImage />
        </button>
        <button className="btn btn-primary" onClick={onSave}>
          Save
        </button>
      </div>

      <button
        className="icon-btn theme-btn"
        aria-label="Toggle light/dark UI"
        title="Toggle light/dark UI"
        onClick={onToggleDarkMode}
      >
        {darkMode ? <IconSun /> : <IconMoon />}
      </button>
    </header>
  );
}
