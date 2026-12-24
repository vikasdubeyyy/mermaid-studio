import type { ThemeVariables } from "../types";

export const DEFAULT_THEME_VARIABLES: ThemeVariables = {
  primaryColor: "#7c3aed",
  primaryTextColor: "#ffffff",
  primaryBorderColor: "#5b21b6",
  lineColor: "#6b6b76",
  secondaryColor: "#a78bfa",
  tertiaryColor: "#ede9fe",
  background: "#ffffff",
  fontFamily: "trebuchet ms",
};

export const THEME_VARIABLE_FIELDS: { key: keyof ThemeVariables; label: string }[] = [
  { key: "primaryColor", label: "Primary" },
  { key: "primaryTextColor", label: "Primary text" },
  { key: "primaryBorderColor", label: "Primary border" },
  { key: "lineColor", label: "Lines" },
  { key: "secondaryColor", label: "Secondary" },
  { key: "tertiaryColor", label: "Tertiary" },
  { key: "background", label: "Background" },
];

export const FONT_OPTIONS = [
  "trebuchet ms",
  "system-ui",
  "Georgia",
  "Courier New",
  "Verdana",
  "Segoe UI",
];
