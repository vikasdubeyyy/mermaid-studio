import { forwardRef, useImperativeHandle, useRef } from "react";
import CodeMirror, { type ReactCodeMirrorRef } from "@uiw/react-codemirror";
import { mermaid } from "codemirror-lang-mermaid";
import { EditorView } from "@codemirror/view";
import { oneDark } from "@codemirror/theme-one-dark";

interface CodeEditorProps {
  code: string;
  onChange: (value: string) => void;
  darkMode: boolean;
  onSaveShortcut?: () => void;
  onForceRenderShortcut?: () => void;
}

export interface CodeEditorHandle {
  jumpToLine: (line: number) => void;
}

const editorTheme = EditorView.theme({
  "&": { height: "100%", fontSize: "14px" },
  ".cm-scroller": { fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, Consolas, monospace" },
});

export const CodeEditor = forwardRef<CodeEditorHandle, CodeEditorProps>(
  ({ code, onChange, darkMode, onSaveShortcut, onForceRenderShortcut }, ref) => {
    const cmRef = useRef<ReactCodeMirrorRef>(null);

    useImperativeHandle(ref, () => ({
      jumpToLine: (line: number) => {
        const view = cmRef.current?.view;
        if (!view) return;
        const clamped = Math.min(Math.max(line, 1), view.state.doc.lines);
        const lineInfo = view.state.doc.line(clamped);
        view.dispatch({
          selection: { anchor: lineInfo.from, head: lineInfo.to },
          effects: EditorView.scrollIntoView(lineInfo.from, { y: "center" }),
        });
        view.focus();
      },
    }));

    const handleKeyDown = (e: React.KeyboardEvent) => {
      const meta = e.ctrlKey || e.metaKey;
      if (meta && e.key.toLowerCase() === "s") {
        e.preventDefault();
        onSaveShortcut?.();
      } else if (meta && e.key === "Enter") {
        e.preventDefault();
        onForceRenderShortcut?.();
      }
    };

    return (
      <div className="code-editor-wrap" onKeyDownCapture={handleKeyDown}>
        <CodeMirror
          ref={cmRef}
          value={code}
          height="100%"
          theme={darkMode ? oneDark : "light"}
          extensions={[mermaid(), editorTheme, EditorView.lineWrapping]}
          onChange={onChange}
          basicSetup={{
            lineNumbers: true,
            foldGutter: true,
            highlightActiveLine: true,
            autocompletion: true,
          }}
        />
      </div>
    );
  },
);
