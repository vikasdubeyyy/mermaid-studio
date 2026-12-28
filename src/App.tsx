import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Group, Panel, Separator, useDefaultLayout, usePanelRef } from "react-resizable-panels";
import { Toolbar } from "./components/Toolbar";
import { CodeEditor, type CodeEditorHandle } from "./components/CodeEditor";
import { DiagramPreview, type DiagramPreviewHandle } from "./components/DiagramPreview";
import { SavedDiagramsPanel } from "./components/SavedDiagramsPanel";
import { ThemeEditor } from "./components/ThemeEditor";
import { CommandPalette, type PaletteAction } from "./components/CommandPalette";
import type { ShareMenuAction } from "./components/ShareMenu";
import { ToastProvider, useToast } from "./hooks/useToast";
import { usePersistedState } from "./hooks/usePersistedState";
import { SAMPLE_DIAGRAM } from "./lib/sample";
import { deleteDiagram, loadDiagrams, upsertDiagram } from "./lib/storage";
import { exportPng, exportSvg } from "./lib/exportImage";
import { copyPngToClipboard, copySvgToClipboard } from "./lib/clipboard";
import { formatMermaid } from "./lib/formatMermaid";
import { buildShareUrl, readShareFromLocation } from "./lib/urlShare";
import { buildMermaidInkImageUrl, buildMermaidInkMarkdown } from "./lib/mermaidInk";
import { loadGistDiagram } from "./lib/gist";
import { DEFAULT_THEME_VARIABLES } from "./lib/themeVariables";
import type { ExportOptions, MermaidTheme, SavedDiagram, ThemeVariables } from "./types";
import "./App.css";

const DRAFT_KEY = "mermaid-studio.draft";

function slugify(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, "-") || "diagram";
}

function loadInitialCode(): { code: string; fromShare: boolean; sharedTheme?: MermaidTheme; sharedVars?: ThemeVariables } {
  const shared = readShareFromLocation();
  if (shared) {
    return { code: shared.code, fromShare: true, sharedTheme: shared.theme, sharedVars: shared.vars };
  }
  try {
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) return { code: JSON.parse(draft).code as string, fromShare: false };
  } catch {
    // ignore corrupt draft
  }
  return { code: SAMPLE_DIAGRAM, fromShare: false };
}

function Studio() {
  const toast = useToast();
  const initial = useMemo(loadInitialCode, []);
  const prefersDark = useMemo(
    () => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false,
    [],
  );

  const [code, setCode] = useState(initial.code);
  const [mermaidTheme, setMermaidTheme] = usePersistedState<MermaidTheme>(
    "mermaid-studio.theme",
    prefersDark ? "dark" : "default",
    initial.sharedTheme,
  );
  const [darkMode, setDarkMode] = usePersistedState("mermaid-studio.dark-mode", prefersDark);
  const [useCustomTheme, setUseCustomTheme] = usePersistedState(
    "mermaid-studio.use-custom-theme",
    false,
    // A shared link says whether it uses custom colours, so it decides either way.
    initial.fromShare ? Boolean(initial.sharedVars) : undefined,
  );
  const [themeVariables, setThemeVariables] = usePersistedState<ThemeVariables>(
    "mermaid-studio.theme-vars",
    DEFAULT_THEME_VARIABLES,
    initial.sharedVars,
  );
  const [exportOptions, setExportOptions] = usePersistedState<ExportOptions>("mermaid-studio.export-options", {
    sizeMode: "scale",
    scale: 2,
    width: 1024,
    height: 768,
    transparentBackground: false,
  });

  const [diagrams, setDiagrams] = useState<SavedDiagram[]>(() => loadDiagrams());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [diagramName, setDiagramName] = useState("Untitled diagram");
  const [sidebarOpen, setSidebarOpen] = usePersistedState("mermaid-studio.sidebar-open", true);
  const [themeEditorOpen, setThemeEditorOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [editorCollapsed, setEditorCollapsed] = usePersistedState("mermaid-studio.editor-collapsed", false);
  // Bumped whenever a different diagram is loaded so the preview re-fits
  // to the available space instead of keeping the previous zoom/pan.
  const [viewResetSignal, setViewResetSignal] = useState(0);

  const previewRef = useRef<DiagramPreviewHandle>(null);
  const editorRef = useRef<CodeEditorHandle>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorPanelRef = usePanelRef();

  const panelLayout = useDefaultLayout({ id: "mermaid-studio-panels", storage: localStorage });

  // The editor pane can be collapsed to give the diagram the full width.
  // react-resizable-panels' collapse()/expand() only change layout, not our
  // own zoom/pan — re-fit the diagram to the newly available space once the
  // layout has settled.
  const handleToggleEditorCollapsed = useCallback(() => {
    const next = !editorCollapsed;
    setEditorCollapsed(next);
    if (next) editorPanelRef.current?.collapse();
    else editorPanelRef.current?.expand();
    window.setTimeout(() => previewRef.current?.fitToScreen(), 60);
  }, [editorCollapsed, setEditorCollapsed, editorPanelRef]);

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
  }, [darkMode]);

  // Sync the panel library's own collapsed state with our persisted
  // preference on mount (its default is always expanded).
  useEffect(() => {
    if (editorCollapsed) editorPanelRef.current?.collapse();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Background draft auto-save, independent of named saves.
  useEffect(() => {
    const handle = window.setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ code, updatedAt: Date.now() }));
      } catch {
        // storage full or unavailable; ignore
      }
    }, 500);
    return () => window.clearTimeout(handle);
  }, [code]);

  const handleNew = useCallback(() => {
    setCode(SAMPLE_DIAGRAM);
    setDiagramName("Untitled diagram");
    setActiveId(null);
    setViewResetSignal((v) => v + 1);
  }, []);

  const handleSave = useCallback(() => {
    const diagram: SavedDiagram = {
      id: activeId ?? crypto.randomUUID(),
      name: diagramName.trim() || "Untitled diagram",
      code,
      updatedAt: Date.now(),
    };
    setDiagrams(upsertDiagram(diagram));
    setActiveId(diagram.id);
    toast.push(`Saved “${diagram.name}”`, "success");
  }, [activeId, code, diagramName, toast]);

  const handleSelect = useCallback((diagram: SavedDiagram) => {
    setActiveId(diagram.id);
    setCode(diagram.code);
    setDiagramName(diagram.name);
    setViewResetSignal((v) => v + 1);
  }, []);

  const handleDelete = useCallback(
    (id: string) => {
      setDiagrams(deleteDiagram(id));
      if (activeId === id) {
        setCode(SAMPLE_DIAGRAM);
        setDiagramName("Untitled diagram");
        setActiveId(null);
      }
      toast.push("Diagram deleted", "info");
    },
    [activeId, toast],
  );

  const handleRename = useCallback(
    (id: string, name: string) => {
      const target = diagrams.find((d) => d.id === id);
      if (!target) return;
      const updated: SavedDiagram = { ...target, name, updatedAt: Date.now() };
      setDiagrams(upsertDiagram(updated));
      if (activeId === id) setDiagramName(name);
    },
    [diagrams, activeId],
  );

  const handleDuplicate = useCallback(
    (id: string) => {
      const target = diagrams.find((d) => d.id === id);
      if (!target) return;
      const copy: SavedDiagram = {
        id: crypto.randomUUID(),
        name: `${target.name} copy`,
        code: target.code,
        updatedAt: Date.now(),
      };
      setDiagrams(upsertDiagram(copy));
      toast.push(`Duplicated “${target.name}”`, "success");
    },
    [diagrams, toast],
  );

  const handleExportSvg = useCallback(() => {
    const svg = previewRef.current?.getSvgElement();
    if (svg) {
      exportSvg(svg, slugify(diagramName));
      toast.push("SVG downloaded", "success");
    }
  }, [diagramName, toast]);

  const handleExportPng = useCallback(async () => {
    const svg = previewRef.current?.getSvgElement();
    if (!svg) return;
    try {
      await exportPng(svg, slugify(diagramName), exportOptions);
      toast.push("PNG downloaded", "success");
    } catch {
      toast.push("Couldn't export PNG", "error");
    }
  }, [diagramName, exportOptions, toast]);

  const handleCopySvg = useCallback(async () => {
    const svg = previewRef.current?.getSvgElement();
    if (!svg) return;
    try {
      await copySvgToClipboard(svg);
      toast.push("SVG copied to clipboard", "success");
    } catch {
      toast.push("Couldn't copy SVG", "error");
    }
  }, [toast]);

  const handleCopyPng = useCallback(async () => {
    const svg = previewRef.current?.getSvgElement();
    if (!svg) return;
    try {
      await copyPngToClipboard(svg, exportOptions);
      toast.push("PNG copied to clipboard", "success");
    } catch {
      toast.push("Couldn't copy PNG (browser may not support it)", "error");
    }
  }, [exportOptions, toast]);

  const handleFormat = useCallback(() => {
    setCode((c) => formatMermaid(c));
    toast.push("Code formatted", "info");
  }, [toast]);

  const handleShare = useCallback(async () => {
    const url = buildShareUrl({
      code,
      theme: mermaidTheme,
      vars: useCustomTheme ? themeVariables : undefined,
    });
    try {
      await navigator.clipboard.writeText(url);
      toast.push("Share link copied to clipboard", "success");
    } catch {
      toast.push(url, "info");
    }
  }, [code, mermaidTheme, useCustomTheme, themeVariables, toast]);

  const copyTextWithFallback = useCallback(
    async (text: string, successMessage: string) => {
      try {
        await navigator.clipboard.writeText(text);
        toast.push(successMessage, "success");
      } catch {
        toast.push(text, "info");
      }
    },
    [toast],
  );

  const handleCopyInkImageLink = useCallback(() => {
    copyTextWithFallback(buildMermaidInkImageUrl(code, mermaidTheme), "Image link copied to clipboard");
  }, [code, mermaidTheme, copyTextWithFallback]);

  const handleCopyInkMarkdown = useCallback(() => {
    copyTextWithFallback(
      buildMermaidInkMarkdown(code, mermaidTheme, diagramName || "diagram"),
      "Markdown copied to clipboard",
    );
  }, [code, mermaidTheme, diagramName, copyTextWithFallback]);

  const handleLoadGist = useCallback(
    async (url: string) => {
      try {
        const { filename, content } = await loadGistDiagram(url);
        setCode(content);
        setDiagramName(filename.replace(/\.(mmd|mermaid|md|txt)$/i, ""));
        setActiveId(null);
        setViewResetSignal((v) => v + 1);
        toast.push(`Loaded ${filename} from Gist`, "success");
      } catch (err) {
        toast.push(err instanceof Error ? err.message : "Couldn't load that Gist", "error");
      }
    },
    [toast],
  );

  const handleImportClick = useCallback(() => fileInputRef.current?.click(), []);

  const handleImportFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        setCode(String(reader.result ?? ""));
        setDiagramName(file.name.replace(/\.(mmd|mermaid|md|txt)$/i, ""));
        setActiveId(null);
        setViewResetSignal((v) => v + 1);
        toast.push(`Imported ${file.name}`, "success");
      };
      reader.onerror = () => toast.push("Couldn't read file", "error");
      reader.readAsText(file);
    },
    [toast],
  );

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleImportFile(file);
      e.target.value = "";
    },
    [handleImportFile],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files?.[0];
      if (file) handleImportFile(file);
    },
    [handleImportFile],
  );

  const handleJumpToLine = useCallback((line: number) => {
    editorRef.current?.jumpToLine(line);
  }, []);

  // Keep the diagram's own light/dark styling in step with the UI when the
  // user hasn't deliberately picked a different Mermaid theme (forest/neutral/
  // base) or turned on custom colors — otherwise toggling the app's dark mode
  // left the diagram rendered in a light theme against a dark canvas.
  const handleToggleDarkMode = useCallback(() => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    if (mermaidTheme === "default" && nextDark) setMermaidTheme("dark");
    else if (mermaidTheme === "dark" && !nextDark) setMermaidTheme("default");
  }, [darkMode, mermaidTheme, setDarkMode, setMermaidTheme]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if ((e.ctrlKey || e.metaKey) && e.key === "\\") {
        e.preventDefault();
        handleToggleEditorCollapsed();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [handleToggleEditorCollapsed]);

  const paletteActions: PaletteAction[] = useMemo(
    () => [
      { id: "new", label: "New diagram", run: handleNew },
      { id: "save", label: "Save diagram", shortcut: "Ctrl+S", run: handleSave },
      { id: "format", label: "Format code", run: handleFormat },
      { id: "share", label: "Copy share link", run: () => void handleShare() },
      { id: "share-image", label: "Copy image link (mermaid.ink)", run: handleCopyInkImageLink },
      { id: "share-markdown", label: "Copy Markdown (mermaid.ink)", run: handleCopyInkMarkdown },
      { id: "import", label: "Import file…", run: handleImportClick },
      { id: "export-svg", label: "Export SVG", run: handleExportSvg },
      { id: "export-png", label: "Export PNG", run: handleExportPng },
      { id: "copy-svg", label: "Copy SVG to clipboard", run: () => void handleCopySvg() },
      { id: "copy-png", label: "Copy PNG to clipboard", run: () => void handleCopyPng() },
      { id: "toggle-dark", label: "Toggle light/dark UI", run: handleToggleDarkMode },
      { id: "toggle-sidebar", label: "Toggle saved diagrams panel", run: () => setSidebarOpen((v) => !v) },
      {
        id: "toggle-editor",
        label: "Toggle code editor pane",
        shortcut: "Ctrl+\\",
        run: handleToggleEditorCollapsed,
      },
      { id: "toggle-theme-editor", label: "Open customize panel", run: () => setThemeEditorOpen((v) => !v) },
    ],
    [
      handleNew,
      handleSave,
      handleFormat,
      handleShare,
      handleCopyInkImageLink,
      handleCopyInkMarkdown,
      handleImportClick,
      handleExportSvg,
      handleExportPng,
      handleCopySvg,
      handleCopyPng,
      handleToggleDarkMode,
      handleToggleEditorCollapsed,
      setSidebarOpen,
    ],
  );

  const shareActions: ShareMenuAction[] = useMemo(
    () => [
      { id: "share-link", label: "Copy share link", hint: "opens this diagram in Mermaid Studio", run: () => void handleShare() },
      { id: "share-image", label: "Copy image link", hint: "PNG hosted via mermaid.ink", run: handleCopyInkImageLink },
      { id: "share-markdown", label: "Copy Markdown", hint: "image embed via mermaid.ink", run: handleCopyInkMarkdown },
    ],
    [handleShare, handleCopyInkImageLink, handleCopyInkMarkdown],
  );

  return (
    <div className="app">
      <Toolbar
        mermaidTheme={mermaidTheme}
        onMermaidThemeChange={setMermaidTheme}
        darkMode={darkMode}
        onToggleDarkMode={handleToggleDarkMode}
        editorCollapsed={editorCollapsed}
        onToggleEditorCollapsed={handleToggleEditorCollapsed}
        onExportPng={handleExportPng}
        onExportSvg={handleExportSvg}
        onCopyPng={() => void handleCopyPng()}
        onCopySvg={() => void handleCopySvg()}
        onNew={handleNew}
        onSave={handleSave}
        onFormat={handleFormat}
        shareActions={shareActions}
        onImportClick={handleImportClick}
        onLoadGist={handleLoadGist}
        onPickTemplate={(template) => {
          setCode(template.code);
          // Some templates are written for one theme; custom colours would hide it.
          if (template.theme) {
            setMermaidTheme(template.theme);
            setUseCustomTheme(false);
          }
          setActiveId(null);
          setViewResetSignal((v) => v + 1);
        }}
        onToggleThemeEditor={() => setThemeEditorOpen((v) => !v)}
        diagramName={diagramName}
        onDiagramNameChange={setDiagramName}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept=".mmd,.mermaid,.md,.txt,text/plain"
        className="visually-hidden"
        onChange={handleFileInputChange}
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className="app-body">
        <SavedDiagramsPanel
          diagrams={diagrams}
          activeId={activeId}
          onSelect={handleSelect}
          onDelete={handleDelete}
          onRename={handleRename}
          onDuplicate={handleDuplicate}
          open={sidebarOpen}
        />
        <main className="workspace" onDragOver={(e) => e.preventDefault()} onDrop={handleDrop}>
          <Group orientation="horizontal" className="resizable-group" {...panelLayout}>
            <Panel
              id="editor"
              defaultSize="50"
              minSize="20"
              collapsible
              collapsedSize="0"
              panelRef={editorPanelRef}
              className="resizable-panel"
            >
              <section className="pane editor-pane">
                <CodeEditor
                  ref={editorRef}
                  code={code}
                  onChange={setCode}
                  darkMode={darkMode}
                  onSaveShortcut={handleSave}
                  onForceRenderShortcut={() => previewRef.current?.renderNow()}
                />
              </section>
            </Panel>
            <Separator className="resizable-separator" />
            <Panel id="preview" defaultSize="50" minSize="20" className="resizable-panel">
              <section className="pane preview-pane">
                <DiagramPreview
                  ref={previewRef}
                  code={code}
                  theme={mermaidTheme}
                  themeVariables={useCustomTheme ? themeVariables : undefined}
                  darkMode={darkMode}
                  onJumpToLine={handleJumpToLine}
                  resetViewSignal={viewResetSignal}
                />
              </section>
            </Panel>
          </Group>
        </main>
        <ThemeEditor
          open={themeEditorOpen}
          onClose={() => setThemeEditorOpen(false)}
          useCustom={useCustomTheme}
          onToggleCustom={setUseCustomTheme}
          vars={themeVariables}
          onChange={setThemeVariables}
          exportOptions={exportOptions}
          onExportOptionsChange={setExportOptions}
        />
      </div>
      <footer className="app-footer">
        <span>Mermaid Studio</span>
        <span className="app-version">v{__APP_VERSION__}</span>
      </footer>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} actions={paletteActions} />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Studio />
    </ToastProvider>
  );
}
