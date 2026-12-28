import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import mermaid from "mermaid";
import { mermaidReady, mermaidThemeName } from "../lib/mermaidSetup";
import { decorateLavender, lavenderConfig, loadLavender, prepareLavender, setLabelStyles } from "../lib/lavender";
import type { MermaidTheme, ThemeVariables } from "../types";

interface DiagramPreviewProps {
  code: string;
  theme: MermaidTheme;
  themeVariables?: ThemeVariables;
  /** The lavender theme follows the app's light or dark mode. */
  darkMode: boolean;
  onJumpToLine?: (line: number) => void;
  /** Bump this when a genuinely different diagram is loaded (new/template/
   *  saved diagram/import) so the view re-fits instead of keeping whatever
   *  zoom/pan the previous diagram was left at. */
  resetViewSignal?: number;
}

export interface DiagramPreviewHandle {
  getSvgElement: () => SVGSVGElement | null;
  renderNow: () => void;
  fitToScreen: () => void;
}

let renderCounter = 0;

const MIN_SCALE = 0.2;
const MAX_SCALE = 4;

function parseErrorLine(message: string): number | null {
  const match = message.match(/line\s+(\d+)/i);
  return match ? parseInt(match[1], 10) : null;
}

// Mermaid emits width="100%" on the root <svg>, which has no concrete
// containing block to resolve against inside our shrink-to-fit flex
// layout — left alone it collapses to 0 or the CSS default replaced-
// element size (300x150) instead of the diagram's real size. Pin it to
// the viewBox's intrinsic pixel size so our own zoom transform has a
// correct base to scale from.
function sizeSvgToViewBox(svg: SVGSVGElement): void {
  const vb = svg.viewBox.baseVal;
  if (vb.width && vb.height) {
    svg.style.width = `${vb.width}px`;
    svg.style.height = `${vb.height}px`;
  }
}

// Mermaid sizes its SVG output to just fit the diagram content, which is
// often tiny relative to the preview pane — without this, most diagrams
// render at their native (small) pixel size instead of filling the space.
function computeFitScale(svg: SVGSVGElement, viewport: HTMLDivElement): number {
  const svgWidth = svg.viewBox.baseVal.width || svg.getBoundingClientRect().width;
  const svgHeight = svg.viewBox.baseVal.height || svg.getBoundingClientRect().height;
  if (!svgWidth || !svgHeight) return 1;
  const padding = 48;
  const availableWidth = viewport.clientWidth - padding;
  const availableHeight = viewport.clientHeight - padding;
  const scale = Math.min(availableWidth / svgWidth, availableHeight / svgHeight, MAX_SCALE);
  return Math.max(MIN_SCALE, scale);
}

export const DiagramPreview = forwardRef<DiagramPreviewHandle, DiagramPreviewProps>(
  ({ code, theme, themeVariables, darkMode, onJumpToLine, resetViewSignal }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const viewportRef = useRef<HTMLDivElement>(null);
    const [error, setError] = useState<string | null>(null);
    const [errorLine, setErrorLine] = useState<number | null>(null);
    const [rendering, setRendering] = useState(false);
    const [scale, setScale] = useState(1);
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const panState = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(
      null,
    );
    const pendingTimeout = useRef<number | null>(null);
    // True right after mount and whenever resetViewSignal changes (a genuinely
    // different diagram was loaded) — consumed by the next successful render.
    const fitOnNextRenderRef = useRef(true);

    useEffect(() => {
      fitOnNextRenderRef.current = true;
    }, [resetViewSignal]);

    useEffect(() => {
      if (theme === "lavender" && !themeVariables) {
        mermaid.initialize({ ...lavenderConfig(darkMode), startOnLoad: false, securityLevel: "strict" });
        return;
      }
      mermaid.initialize({
        startOnLoad: false,
        theme: themeVariables || theme === "lavender" ? "base" : mermaidThemeName(theme),
        themeVariables: themeVariables
          ? {
              primaryColor: themeVariables.primaryColor,
              primaryTextColor: themeVariables.primaryTextColor,
              primaryBorderColor: themeVariables.primaryBorderColor,
              lineColor: themeVariables.lineColor,
              secondaryColor: themeVariables.secondaryColor,
              tertiaryColor: themeVariables.tertiaryColor,
              background: themeVariables.background,
              fontFamily: themeVariables.fontFamily,
            }
          : undefined,
        securityLevel: "strict",
      });
    }, [theme, themeVariables, darkMode]);

    const runRender = useCallback(async () => {
      const trimmed = code.trim();
      if (!trimmed) {
        if (containerRef.current) containerRef.current.innerHTML = "";
        setError(null);
        setErrorLine(null);
        setRendering(false);
        return;
      }
      try {
        const id = `mermaid-diagram-${renderCounter++}`;
        const lavender = theme === "lavender" && !themeVariables;
        const fontCss = lavender ? await loadLavender() : "";
        await mermaidReady;
        setLabelStyles(lavender ? darkMode : null);
        const { svg, bindFunctions } = await mermaid.render(id, lavender ? prepareLavender(trimmed) : trimmed);
        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
          // Puts the HTML labels into the inserted diagram.
          bindFunctions?.(containerRef.current);
          setError(null);
          setErrorLine(null);

          const svgEl = containerRef.current.querySelector("svg");
          if (svgEl && lavender) decorateLavender(svgEl, fontCss, darkMode);
          if (svgEl) sizeSvgToViewBox(svgEl);

          if (fitOnNextRenderRef.current) {
            fitOnNextRenderRef.current = false;
            if (svgEl && viewportRef.current) {
              setScale(computeFitScale(svgEl, viewportRef.current));
              setOffset({ x: 0, y: 0 });
            }
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
        setErrorLine(parseErrorLine(message));
      } finally {
        setRendering(false);
      }
      // theme/themeVariables aren't read directly here, but mermaid.render()
      // depends on the global config the other effect just applied via
      // mermaid.initialize(), so this must re-run whenever they change.
    }, [code, theme, themeVariables, darkMode]);

    useImperativeHandle(ref, () => ({
      getSvgElement: () => containerRef.current?.querySelector("svg") ?? null,
      renderNow: () => {
        if (pendingTimeout.current) window.clearTimeout(pendingTimeout.current);
        setRendering(true);
        void runRender();
      },
      fitToScreen: () => fitToScreen(),
    }));

    useEffect(() => {
      setRendering(true);
      pendingTimeout.current = window.setTimeout(() => {
        void runRender();
      }, 300);

      return () => {
        if (pendingTimeout.current) window.clearTimeout(pendingTimeout.current);
      };
    }, [runRender]);

    const zoomBy = useCallback((factor: number) => {
      setScale((s) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s * factor)));
    }, []);

    const resetView = useCallback(() => {
      setScale(1);
      setOffset({ x: 0, y: 0 });
    }, []);

    const fitToScreen = useCallback(() => {
      const svg = containerRef.current?.querySelector("svg");
      const viewport = viewportRef.current;
      if (!svg || !viewport) return;
      setScale(computeFitScale(svg, viewport));
      setOffset({ x: 0, y: 0 });
    }, []);

    const handleWheel = (e: React.WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoomBy(e.deltaY < 0 ? 1.1 : 0.9);
    };

    const handlePointerDown = (e: React.PointerEvent) => {
      panState.current = { startX: e.clientX, startY: e.clientY, originX: offset.x, originY: offset.y };
      (e.target as Element).setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
      if (!panState.current) return;
      const dx = e.clientX - panState.current.startX;
      const dy = e.clientY - panState.current.startY;
      setOffset({ x: panState.current.originX + dx, y: panState.current.originY + dy });
    };

    const handlePointerUp = () => {
      panState.current = null;
    };

    return (
      <div className="diagram-preview">
        {error && (
          <div className="diagram-error">
            <div>{error}</div>
            {errorLine !== null && onJumpToLine && (
              <button type="button" className="diagram-error-jump" onClick={() => onJumpToLine(errorLine)}>
                Jump to line {errorLine}
              </button>
            )}
          </div>
        )}
        {rendering && <div className="diagram-loading" aria-hidden="true" />}
        <div className="zoom-controls" role="group" aria-label="Zoom controls">
          <button type="button" className="icon-btn" aria-label="Zoom out" onClick={() => zoomBy(0.8)}>
            −
          </button>
          <button type="button" className="zoom-level" aria-label="Reset zoom" onClick={resetView}>
            {Math.round(scale * 100)}%
          </button>
          <button type="button" className="icon-btn" aria-label="Zoom in" onClick={() => zoomBy(1.25)}>
            +
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Fit to screen"
            title="Fit to screen"
            onClick={fitToScreen}
          >
            ⤢
          </button>
        </div>
        <div
          className="diagram-viewport"
          ref={viewportRef}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          <div
            className="diagram-canvas"
            ref={containerRef}
            style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}
          />
        </div>
      </div>
    );
  },
);
