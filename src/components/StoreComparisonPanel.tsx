"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Layers,
  RefreshCw,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";
import { StoreComparisonResponse } from "@/lib/types";
import { cn, formatINR } from "@/lib/utils";

interface StoreComparisonPanelProps {
  comparison: StoreComparisonResponse | null;
  selectedStrategy: string;
  onSelectStrategy: (slugOrSplit: string) => void;
  onReplaceMissingItem: (fromProductId: string, toProductId: string) => void;
  onOpenCheckout: () => void;
  onOpenSaveModal: () => void;
  hasItems: boolean;
}

export function StoreComparisonPanel({
  comparison,
  selectedStrategy,
  onSelectStrategy,
  onReplaceMissingItem,
  onOpenCheckout,
  onOpenSaveModal,
  hasItems,
}: StoreComparisonPanelProps) {
  const [showSplitDetails, setShowSplitDetails] = useState(false);

  return (
    <aside className="space-y-4">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 sm:p-5">
        <div className="mb-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Store className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Live Multi-Store Matrix
            </h2>
          </div>
          <span className="text-[11px] font-medium text-slate-400">
            Incl. delivery fees
          </span>
        </div>

        {!hasItems || !comparison ? (
          <p className="py-6 text-center text-xs text-slate-400">
            Add items to compare live totals across FreshMart Express, ValueBasket
            Superstore & GreenLeaf Organic.
          </p>
        ) : (
          <div className="space-y-3">
            {/* Store Cards */}
            {comparison.stores.map((card) => {
              const selected = selectedStrategy === card.store.slug;
              return (
                <div
                  key={card.store.id}
                  onClick={() => onSelectStrategy(card.store.slug)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectStrategy(card.store.slug);
                    }
                  }}
                  className={cn(
                    "cursor-pointer rounded-xl border p-3.5 transition",
                    card.isBestSingleStore
                      ? "border-emerald-400/90 bg-emerald-50/40 dark:border-emerald-700 dark:bg-emerald-950/20"
                      : selected
                        ? "border-sky-400 bg-sky-50/30 dark:border-sky-700 dark:bg-sky-950/20"
                        : "border-slate-200/90 bg-slate-50/40 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-slate-700"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: card.store.accentColor }}
                        />
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {card.store.name}
                        </h3>
                        {card.isBestSingleStore && (
                          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            Best Single-Store
                          </span>
                        )}
                        {!card.isCompleteBasket && card.missingItems.length > 0 && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                            {card.missingItems.length} missing
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {card.store.deliveryTimeMins} mins
                        </span>
                        <span>•</span>
                        <span>
                          {card.availableCount}/{card.totalRequestedCount} in stock
                        </span>
