"use client";

import {
  Bookmark,
  Cpu,
  Moon,
  ShoppingCart,
  Sparkles,
  Sun,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface HeaderProps {
  aiMode: "gemini" | "fallback";
  aiDetail?: string;
  savedCount: number;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onOpenSaved: () => void;
}

export function Header({
  aiMode,
  aiDetail,
  savedCount,
  theme,
  onToggleTheme,
  onOpenSaved,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm shadow-emerald-500/25">
            <ShoppingCart className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                SmartCart <span className="text-emerald-600 dark:text-emerald-400">AI</span>
              </span>
              <span
                title={aiDetail}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 transition-colors",
                  aiMode === "gemini"
                    ? "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/60"
                    : "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/60"
                )}
              >
