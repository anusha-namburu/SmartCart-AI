import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function formatUnitPrice(
  unitPricePer100: number,
  packageUnit: string
): string {
  if (packageUnit === "pcs") {
    return `₹${unitPricePer100.toFixed(1)}/pc`;
  }
  return `₹${unitPricePer100.toFixed(1)}/100${packageUnit}`;
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
