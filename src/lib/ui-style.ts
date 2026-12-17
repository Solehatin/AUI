import type { CSSProperties } from "react";
import type { Density, FontFamily, Radius, UISpec } from "./domain";

const radiusMap: Record<Radius, string> = {
  sm: "0.375rem",
  md: "0.75rem",
  lg: "1rem",
  xl: "1.5rem",
};

const gapMap: Record<Density, string> = {
  compact: "0.5rem",
  comfortable: "1rem",
  spacious: "1.5rem",
};

const padMap: Record<Density, string> = {
  compact: "0.75rem",
  comfortable: "1rem",
  spacious: "1.5rem",
};

const fontMap: Record<FontFamily, string> = {
  sans: '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  readable: 'Verdana, "Atkinson Hyperlegible", "Segoe UI", sans-serif',
};

export type AuiStyle = CSSProperties & Record<`--${string}`, string | number>;

export function getUIStyle(spec: UISpec): AuiStyle {
  return {
    "--aui-font-scale": spec.fontScale,
    "--aui-radius": radiusMap[spec.borderRadius],
    "--aui-gap": gapMap[spec.density],
    "--aui-pad": padMap[spec.density],
    "--aui-font-family": fontMap[spec.fontFamily],
  };
}

export function gridClass(spec: UISpec) {
  switch (spec.layout) {
    case "grid-2":
      return "grid grid-cols-1 sm:grid-cols-2";
    case "grid-3":
      return "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
    case "grid-4":
      return "grid grid-cols-2 lg:grid-cols-4";
    case "list":
      return "grid grid-cols-1";
    case "hero":
      return "grid grid-cols-1 lg:grid-cols-2";
    default:
      return "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
  }
}

export function mediaHeight(spec: UISpec) {
  switch (spec.media) {
    case "large":
      return "h-56";
    case "optimized":
      return "h-40";
    case "text-first":
      return "h-24";
    default:
      return "h-40";
  }
}
