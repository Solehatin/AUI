import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function parseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function formatPercent(value: number, digits = 1) {
  // Naive Bayes posteriors can be extremely small (e.g. 1e-8). Showing "0.0%"
  // makes a non-zero probability look impossible, so show a floor marker instead.
  if (value === 0) return "0%";
  if (value > 0 && value < 0.0001) return "<0,01%";
  const fixed = (value * 100).toFixed(digits);
  const [intPart, fracPart] = fixed.split(".");
  return `${intPart}${fracPart ? `,${fracPart}` : ""}%`;
}

export function formatNumber(value: number, digits = 0) {
  const fixed = value.toFixed(Math.max(0, digits));
  const [intPart, fracPart = ""] = fixed.split(".");
  const withThousands = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return fracPart ? `${withThousands},${fracPart}` : withThousands;
}

export function formatRupiah(value: number) {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  const intPart = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}Rp ${intPart}`;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function titleCase(value: string) {
  return value
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}
