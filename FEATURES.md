# Mermaid Studio — Feature Tracker

Status legend: ⬜ Planned · 🟨 In progress · ✅ Done

## Diagram & editor
- ✅ Template gallery — 21 diagram types (flowchart, sequence, class, ER, gantt, state, mindmap,
  pie, user journey, git graph, requirement, quadrant, C4 context, timeline, XY chart, sankey,
  block, packet, kanban, radar, treemap), each verified to actually render on the installed
  Mermaid version before being added
- ✅ Pan/zoom on preview (Ctrl/Cmd+scroll to zoom, drag to pan, fit-to-screen button)
- ✅ Auto-fit the diagram to the available space on first load and whenever a different diagram
  is loaded (new/template/saved/import/Gist), without disturbing zoom/pan during normal editing
- ✅ Draggable divider between editor and preview (react-resizable-panels, layout persisted)
- ✅ Collapse/hide the code editor pane to give the diagram the full width — toolbar toggle,
  Ctrl+\ shortcut, and command palette entry; state persists, and the diagram auto-refits to the
  freed space on collapse/expand
- ✅ Format/beautify Mermaid code button (indent-aware; skips whitespace-sensitive diagrams like mindmap)
- ✅ Jump-to-error-line on parse error (clickable link in the error banner)
- ✅ Keyboard shortcuts: Ctrl+S save, Ctrl+Enter force re-render, Ctrl+K command palette

## Customization
- ✅ Lavender theme for flowcharts: pastel group panels, two-line card nodes (text after `<br/>`),
  right-angled edges, light and dark with the app; comes with the "Architecture (lavender)" template
- ✅ Custom theme editor (`themeVariables`: node/edge/text colors, font) with color pickers
- ✅ PNG export sizing: Auto (1x/2x/3x scale), explicit Width, or explicit Height in pixels
  (aspect ratio preserved), plus transparent background toggle
- ✅ Configurable font family for rendered diagrams

## Sharing & persistence
- ✅ Shareable link — diagram + theme encoded in URL (lz-string), no external service
- ✅ Shareable image link / Markdown snippet via [mermaid.ink](https://mermaid.ink) (a public
  rendering service — using this sends your diagram source to their servers)
- ✅ Import — drag-and-drop onto the workspace, "Import → From file…", or "Import → From Gist
  URL" (fetches a public Gist via GitHub's API and loads its first diagram-like file)
- ✅ Background auto-save draft (separate from named Save), restored on reload
- ✅ Rename/duplicate saved diagram + search box in sidebar
- ✅ Copy SVG/PNG to clipboard

## UI/UX polish
- ✅ Toast confirmations (save, copy, import, delete, errors)
- ✅ Loading indicator for preview render
- ✅ Sidebar empty state + inline-editable diagram name field
- ✅ Responsive layout for narrow windows (sidebar/toolbar wrap)
- ✅ ARIA labels + visible focus states on icon buttons
- ✅ Remember last-used Mermaid theme, dark mode, pane widths, custom theme, sidebar state across reloads

## Notes from implementation
- Fixed: PNG export/copy threw `SecurityError: Tainted canvases may not be exported` for any
  diagram using `foreignObject` (e.g. default flowcharts) — Chrome taints canvases when an SVG
  with `foreignObject` is loaded via a `blob:` URL. Fixed by loading the SVG as a base64 `data:`
  URI instead ([src/lib/svgToPng.ts](src/lib/svgToPng.ts)).
- Fixed: the diagram preview didn't re-render when only the Mermaid theme/custom colors changed
  (only code changes triggered a render) — the render effect's dependency array was missing
  `theme`/`themeVariables` ([src/components/DiagramPreview.tsx](src/components/DiagramPreview.tsx)).
- Fixed: toggling the app's dark/light UI mode never changed the Mermaid diagram's own theme, so
  dark mode showed light-themed diagram nodes on a dark canvas. The toggle now pairs the
  `default`/`dark` Mermaid themes with the UI mode, leaving explicit theme choices alone
  ([src/App.tsx](src/App.tsx)).
- Fixed: every diagram rendered far smaller than it should, and zooming barely grew it. Mermaid's
  `width="100%"` on the root `<svg>` had no concrete containing block to resolve against inside
  the shrink-to-fit flex preview layout, so it collapsed to 0 or the CSS default replaced-element
  size (300×150) — then the zoom transform scaled from that wrong base. Fixed by explicitly
  sizing the SVG from its own viewBox after each render
  ([src/components/DiagramPreview.tsx](src/components/DiagramPreview.tsx)).
