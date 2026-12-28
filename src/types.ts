export type MermaidTheme = "default" | "dark" | "forest" | "neutral" | "base" | "lavender";

export interface SavedDiagram {
  id: string;
  name: string;
  code: string;
  updatedAt: number;
}

export interface ThemeVariables {
  primaryColor: string;
  primaryTextColor: string;
  primaryBorderColor: string;
  lineColor: string;
  secondaryColor: string;
  tertiaryColor: string;
  background: string;
  fontFamily: string;
}

export type PngSizeMode = "scale" | "width" | "height";

export interface ExportOptions {
  sizeMode: PngSizeMode;
  scale: 1 | 2 | 3;
  width: number;
  height: number;
  transparentBackground: boolean;
}

export interface ToastMessage {
  id: string;
  text: string;
  variant: "success" | "error" | "info";
}
