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
                </span>
                <input
                  type="number"
                  min={200}
                  max={20000}
                  step={50}
                  aria-label="Target budget in rupees"
                  value={budget}
                  onChange={(e) => {
                    const n = parseInt(e.target.value, 10);
                    if (!Number.isNaN(n)) {
                      onBudgetChange(Math.max(100, Math.min(25000, n)));
                    }
                  }}
                  className="w-16 bg-transparent pl-1 text-right font-mono text-sm font-bold text-slate-900 focus:outline-none dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <motion.div
              className={cn(
                "h-full rounded-full transition-colors duration-300",
                isOver
                  ? "bg-gradient-to-r from-amber-500 to-rose-500"
                  : isNear
                    ? "bg-amber-500"
                    : "bg-gradient-to-r from-emerald-500 to-teal-500"
              )}
              initial={false}
              animate={{ width: `${pct}%` }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
            />
          </div>

          {/* Slider */}
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] text-slate-400">₹500</span>
            <input
              type="range"
              min={500}
              max={6000}
              step={50}
              aria-label="Budget slider"
              value={Math.min(6000, Math.max(500, budget))}
              onChange={(e) => onBudgetChange(Number(e.target.value))}
              className="smartcart-slider w-full bg-slate-200 dark:bg-slate-700"
            />
            <span className="font-mono text-[11px] text-slate-400">₹6,000</span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            disabled={isOptimizing || itemCount === 0}
            onClick={onOptimize}
            className={cn(
              "inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold shadow-sm transition lg:w-auto",
              isOver
                ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-emerald-600/25 hover:from-emerald-700 hover:to-teal-700"
                : "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
            )}
          >
            {isOptimizing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Optimizing...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Optimize for Budget
              </>
            )}
          </button>
        </div>
      </div>

      {/* Optimization Diff Summary */}
      {lastOptimization && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3.5 dark:border-emerald-900/70 dark:bg-emerald-950/30"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <TrendingDown className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                  Total Money Saved:{" "}
                  <span className="font-mono text-emerald-700 dark:text-emerald-400">
                    {formatINR(lastOptimization.totalSaved)}
                  </span>
                </p>
                <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                  {lastOptimization.notes.join(" ")}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissOptimization}
              aria-label="Dismiss optimization summary"
              className="rounded-lg p-1 text-emerald-700/70 hover:bg-emerald-100 hover:text-emerald-900 dark:text-emerald-400 dark:hover:bg-emerald-900/50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {(lastOptimization.swaps.length > 0 ||
            lastOptimization.trimmedItems.length > 0) && (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {lastOptimization.swaps.map((s, idx) => (
                <div
                  key={`${s.fromProductId}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200/60 bg-white/90 px-3 py-2 text-xs dark:border-emerald-900/50 dark:bg-slate-900/80"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-100">
                      <span className="truncate text-slate-400 line-through">
                        {s.fromBrand}
                      </span>
                      <ArrowRightLeft className="h-3 w-3 shrink-0 text-emerald-600" />
                      <span className="truncate font-semibold text-emerald-700 dark:text-emerald-400">
                        {s.toName} ({s.toBrand})
                      </span>
                    </div>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {s.reason}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md bg-emerald-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                    {s.savedAmount >= 0
                      ? `-${formatINR(s.savedAmount)}`
                      : `+${formatINR(Math.abs(s.savedAmount))}`}
                  </span>
                </div>
              ))}
              {lastOptimization.trimmedItems.map((t, idx) => (
                <div
                  key={`${t.productId}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-amber-200/70 bg-white/90 px-3 py-2 text-xs dark:border-amber-900/50 dark:bg-slate-900/80"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-800 dark:text-slate-100">
                      {t.name} ({t.oldQty} → {t.newQty})
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {t.reason}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md bg-amber-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
                    -{formatINR(t.savedAmount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </section>
  );
}
