import { useRef, useState } from "react";
import { HexColorPicker } from "react-colorful";
import { FONT_OPTIONS, THEME_VARIABLE_FIELDS, DEFAULT_THEME_VARIABLES } from "../lib/themeVariables";
import { IconClose } from "./Icons";
import type { ExportOptions, PngSizeMode, ThemeVariables } from "../types";

const SIZE_MODES: { value: PngSizeMode; label: string }[] = [
  { value: "scale", label: "Auto" },
  { value: "width", label: "Width" },
  { value: "height", label: "Height" },
];

interface ThemeEditorProps {
  open: boolean;
  onClose: () => void;
  useCustom: boolean;
  onToggleCustom: (v: boolean) => void;
  vars: ThemeVariables;
  onChange: (vars: ThemeVariables) => void;
  exportOptions: ExportOptions;
  onExportOptionsChange: (opts: ExportOptions) => void;
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  return (
    <div className="color-field" ref={rootRef}>
      <span className="color-field-label">{label}</span>
      <button
        type="button"
        className="color-swatch"
        style={{ background: value }}
        aria-label={`${label} color`}
        onClick={() => setPickerOpen((v) => !v)}
      />
      {pickerOpen && (
        <div className="color-popover">
          <HexColorPicker color={value} onChange={onChange} />
          <button type="button" className="btn color-popover-close" onClick={() => setPickerOpen(false)}>
            Done
          </button>
        </div>
      )}
    </div>
  );
}

export function ThemeEditor({
  open,
  onClose,
  useCustom,
  onToggleCustom,
  vars,
  onChange,
  exportOptions,
  onExportOptionsChange,
}: ThemeEditorProps) {
  if (!open) return null;

  return (
    <div className="theme-editor-panel" role="dialog" aria-label="Theme customization">
      <div className="theme-editor-header">
        <h2>Customize</h2>
        <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
          <IconClose />
        </button>
      </div>

      <label className="theme-editor-toggle">
        <input
          type="checkbox"
          checked={useCustom}
          onChange={(e) => onToggleCustom(e.target.checked)}
        />
        Use custom colors
      </label>

      <div className={`theme-editor-fields${useCustom ? "" : " disabled"}`}>
        {THEME_VARIABLE_FIELDS.map((f) => (
          <ColorField
            key={f.key}
            label={f.label}
            value={vars[f.key]}
            onChange={(v) => onChange({ ...vars, [f.key]: v })}
          />
        ))}

        <label className="theme-editor-select">
          <span>Font</span>
          <select
            value={vars.fontFamily}
            onChange={(e) => onChange({ ...vars, fontFamily: e.target.value })}
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="btn"
          onClick={() => onChange({ ...DEFAULT_THEME_VARIABLES })}
        >
          Reset colors
        </button>
      </div>

      <hr className="theme-editor-divider" />

      <h3 className="theme-editor-subtitle">PNG export</h3>
      <div className="theme-editor-export">
        <div className="size-mode-tabs" role="group" aria-label="PNG size mode">
          {SIZE_MODES.map((m) => (
            <button
              key={m.value}
              type="button"
              className={`size-mode-tab${exportOptions.sizeMode === m.value ? " active" : ""}`}
              onClick={() => onExportOptionsChange({ ...exportOptions, sizeMode: m.value })}
            >
              {m.label}
            </button>
          ))}
        </div>

        {exportOptions.sizeMode === "scale" && (
          <label className="theme-editor-select">
            <span>Scale</span>
            <select
              value={exportOptions.scale}
              onChange={(e) =>
                onExportOptionsChange({
                  ...exportOptions,
                  scale: Number(e.target.value) as ExportOptions["scale"],
                })
              }
            >
              <option value={1}>1x</option>
              <option value={2}>2x</option>
              <option value={3}>3x</option>
            </select>
          </label>
        )}

        {exportOptions.sizeMode === "width" && (
          <label className="theme-editor-select">
            <span>Width</span>
            <input
              type="number"
              min={1}
              className="size-input"
              value={exportOptions.width}
              onChange={(e) =>
                onExportOptionsChange({ ...exportOptions, width: Math.max(1, Number(e.target.value) || 1) })
              }
            />
          </label>
        )}

        {exportOptions.sizeMode === "height" && (
          <label className="theme-editor-select">
            <span>Height</span>
            <input
              type="number"
              min={1}
              className="size-input"
              value={exportOptions.height}
              onChange={(e) =>
                onExportOptionsChange({ ...exportOptions, height: Math.max(1, Number(e.target.value) || 1) })
              }
            />
          </label>
        )}

        <label className="theme-editor-toggle">
          <input
            type="checkbox"
            checked={exportOptions.transparentBackground}
            onChange={(e) =>
              onExportOptionsChange({ ...exportOptions, transparentBackground: e.target.checked })
            }
          />
          Transparent background
        </label>
      </div>
    </div>
  );
}
