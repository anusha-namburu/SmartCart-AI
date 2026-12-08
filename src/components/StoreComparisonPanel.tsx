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
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="font-mono text-base font-extrabold text-slate-900 dark:text-white">
                        {formatINR(card.totalWithDelivery)}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {card.deliveryFee === 0 ? (
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            Free Delivery
                          </span>
                        ) : (
                          `+${formatINR(card.deliveryFee)} delivery`
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Subtotal + MRP savings */}
                  <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <span>
                      Items:{" "}
                      <strong className="font-mono text-slate-700 dark:text-slate-200">
                        {formatINR(card.itemsSubtotal)}
                      </strong>
                    </span>
                    {card.totalSavingsVsMrp > 0 && (
                      <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                        Save {formatINR(card.totalSavingsVsMrp)} vs MRP
                      </span>
                    )}
                  </div>

                  {/* Missing / Out-of-stock Alerts */}
                  {card.missingItems.length > 0 && (
                    <div
                      className="mt-2.5 space-y-1.5 rounded-lg border border-amber-200 bg-amber-50/80 p-2.5 dark:border-amber-900/60 dark:bg-amber-950/30"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {card.missingItems.map((miss) => (
                        <div
                          key={miss.productId}
                          className="flex flex-wrap items-center justify-between gap-2 text-[11px]"
                        >
                          <div className="flex items-center gap-1.5 text-amber-900 dark:text-amber-300">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                            <span>
                              <strong>{miss.productName}</strong> out of stock
                            </span>
                          </div>
                          {miss.replacement && (
                            <button
                              type="button"
                              onClick={() =>
                                onReplaceMissingItem(
                                  miss.productId,
                                  miss.replacement!.productId
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-md bg-amber-600 px-2 py-1 text-[10px] font-semibold text-white transition hover:bg-amber-700"
                            >
                              <RefreshCw className="h-2.5 w-2.5" />
                              Use {miss.replacement.brand} (
                              {formatINR(miss.replacement.price)})
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Smart Split-Cart Card */}
            <div
              onClick={() => onSelectStrategy("split-cart")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectStrategy("split-cart");
                }
              }}
              className={cn(
                "cursor-pointer rounded-xl border p-3.5 transition",
                selectedStrategy === "split-cart"
                  ? "border-indigo-500 bg-indigo-50/50 dark:border-indigo-500 dark:bg-indigo-950/30"
                  : "border-slate-200 bg-gradient-to-br from-slate-50 to-indigo-50/30 hover:border-indigo-300 dark:border-slate-800 dark:from-slate-900 dark:to-indigo-950/20"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Layers className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Smart Split-Cart
                    </h3>
                    {comparison.splitCart.extraSavingsVsBestSingle > 0 && (
                      <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        Save +{formatINR(comparison.splitCart.extraSavingsVsBestSingle)}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Cherry-picks lowest price per item across{" "}
                    {comparison.splitCart.storeBreakdowns.length} stores
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-mono text-base font-extrabold text-indigo-700 dark:text-indigo-300">
                    {formatINR(comparison.splitCart.total)}
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {comparison.splitCart.deliveryFees === 0
                      ? "Free Delivery"
                      : `+${formatINR(comparison.splitCart.deliveryFees)} fees`}
                  </p>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[11px] dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">
                  {comparison.splitCart.extraSavingsVsBestSingle > 0
                    ? `Beats best single store by ${formatINR(comparison.splitCart.extraSavingsVsBestSingle)}`
                    : comparison.splitCart.extraSavingsVsBestSingle === 0
                      ? "Matches best single store total"
                      : `Single-store saves ${formatINR(Math.abs(comparison.splitCart.extraSavingsVsBestSingle))} on delivery`}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowSplitDetails((v) => !v);
                  }}
                  className="inline-flex items-center gap-0.5 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  {showSplitDetails ? "Hide split" : "View split"}
                  {showSplitDetails ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              {showSplitDetails && (
                <div
                  className="mt-2.5 space-y-1.5 border-t border-indigo-200/60 pt-2.5 dark:border-indigo-900/50"
                  onClick={(e) => e.stopPropagation()}
                >
                  {comparison.splitCart.storeBreakdowns.map((b) => (
                    <div
                      key={b.storeSlug}
                      className="flex items-center justify-between text-[11px]"
                    >
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {b.storeName} ({b.itemCount} items)
                      </span>
                      <span className="font-mono text-slate-600 dark:text-slate-300">
                        {formatINR(b.subtotal)}
                        {b.deliveryFee > 0 ? ` + ${formatINR(b.deliveryFee)}` : " (Free del.)"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={onOpenSaveModal}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Save Basket
              </button>
              <button
                type="button"
                onClick={onOpenCheckout}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700"
              >
                <ShoppingBag className="h-4 w-4" />
                Checkout Summary
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Quick Store Delivery Legend */}
      {comparison && (
        <div className="rounded-xl border border-slate-200/70 bg-white/70 px-4 py-3 text-[11px] text-slate-500 dark:border-slate-800/80 dark:bg-slate-900/50 dark:text-slate-400">
          <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
            <Truck className="h-3.5 w-3.5 text-emerald-600" />
            Free Delivery Thresholds
          </div>
          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
            {comparison.stores.map((c) => (
              <span key={c.store.id}>
                {c.store.name.split(" ")[0]}: {formatINR(c.store.freeDeliveryThreshold)}+
              </span>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
