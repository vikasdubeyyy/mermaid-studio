# Mermaid Studio

A quiet editor for diagrams written as text. Type [Mermaid](https://mermaid.js.org) on the left and
see the diagram on the right. It runs entirely in your browser: there is no account and no backend.

![Mermaid Studio: flowchart code on the left and the rendered diagram on the right](docs/screenshot.webp)

## What it does

- Templates for 21 diagram types, from flowcharts and sequence diagrams to Gantt, ER and C4.
- Live preview with pan, zoom and fit to screen. Parse errors link to the line that caused them.
- Format the code, save diagrams, rename and search them, and restore an unsaved draft after a reload.
- A theme editor for colours and font, and a light or dark interface.
- Export to PNG or SVG at the size you choose, or copy it to the clipboard.
- Share a link that carries the diagram inside it.
- Import a file by drag and drop, or a public GitHub Gist by its URL.

Shortcuts: `Ctrl+S` save, `Ctrl+Enter` render again, `Ctrl+K` command palette, `Ctrl+\` hide the editor.

## Where your diagram goes

- Rendering happens in your browser, and saved diagrams stay in its local storage.
- A share link holds the diagram in its address. Whoever serves the app receives that address when
  the link is opened.
- **Image links and Markdown snippets use [mermaid.ink](https://mermaid.ink).** Using them sends your
  diagram to that public service, so do not use them for anything private.
- Importing a Gist calls GitHub's API.

## Run it

You need Node.js 22.12 or newer.

```
git clone https://github.com/vikasdubeyyy/mermaid-studio
cd mermaid-studio
npm ci
npm run dev
```

`npm run build` writes a static site to `dist/`, which any static host can serve. `npm run lint`
checks the code.

## Built with

React, TypeScript, Vite, CodeMirror and Mermaid.

## Versions

`version` in `package.json` is the only source of the version number. It is shown in the footer, and
the build writes it to `dist/version.json`. CI fails if the interface changes without a new version.

The workflow in `.github/workflows/` also deploys the author's own copy. In a fork it runs the checks
and skips the deploy.

## License

MIT, see [`LICENSE`](LICENSE). The bundled fonts (Fraunces, Newsreader, JetBrains Mono) are under the
SIL Open Font License, see [`public/fonts/OFL.txt`](public/fonts/OFL.txt).

This is an independent project, not affiliated with the Mermaid project.
