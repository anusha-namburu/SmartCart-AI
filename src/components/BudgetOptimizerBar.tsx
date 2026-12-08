"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  Loader2,
  Sparkles,
  TrendingDown,
  X,
} from "lucide-react";
import { OptimizationResult } from "@/lib/types";
import { cn, formatINR } from "@/lib/utils";

interface BudgetOptimizerBarProps {
  budget: number;
  onBudgetChange: (val: number) => void;
  currentTotal: number;
  itemCount: number;
  onOptimize: () => void;
  isOptimizing: boolean;
  lastOptimization: OptimizationResult | null;
  onDismissOptimization: () => void;
}

export function BudgetOptimizerBar({
  budget,
  onBudgetChange,
  currentTotal,
  itemCount,
  onOptimize,
  isOptimizing,
  lastOptimization,
  onDismissOptimization,
}: BudgetOptimizerBarProps) {
  const ratio = budget > 0 ? currentTotal / budget : 0;
  const pct = Math.min(100, Math.round(ratio * 100));
  const isOver = currentTotal > budget;
  const isNear = !isOver && ratio >= 0.88;
  const delta = Math.abs(budget - currentTotal);

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Budget Target
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                  isOver
                    ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800/60"
                    : isNear
                      ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/60"
                      : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/60"
                )}
              >
                {isOver ? (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {formatINR(delta)} over budget
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {formatINR(delta)} under budget
                  </>
                )}
              </span>
            </div>

            <div className="flex items-baseline gap-1.5 font-mono">
              <span
                className={cn(
                  "text-lg font-bold",
                  isOver
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-slate-900 dark:text-white"
                )}
              >
                {formatINR(currentTotal)}
              </span>
              <span className="text-xs text-slate-400">/</span>
              <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 dark:border-slate-700 dark:bg-slate-800">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  ₹
