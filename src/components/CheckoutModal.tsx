"use client";

import { useState } from "react";
import { CheckCircle2, Layers, ShieldCheck, Store, X } from "lucide-react";
import { StoreComparisonResponse } from "@/lib/types";
import { formatINR } from "@/lib/utils";

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  comparison: StoreComparisonResponse | null;
  selectedStrategy: string;
  optimizationSavings: number;
}

export function CheckoutModal({
  open,
  onClose,
  comparison,
  selectedStrategy,
  optimizationSavings,
}: CheckoutModalProps) {
  const [confirmed, setConfirmed] = useState(false);

  if (!open || !comparison) return null;

  const isSplit = selectedStrategy === "split-cart";
  const selectedStoreCard =
    comparison.stores.find((s) => s.store.slug === selectedStrategy) ??
    comparison.stores.find((s) => s.isBestSingleStore) ??
    comparison.stores[0];

  const finalTotal = isSplit
    ? comparison.splitCart.total
    : selectedStoreCard.totalWithDelivery;

  const itemsSubtotal = isSplit
    ? comparison.splitCart.itemsSubtotal
    : selectedStoreCard.itemsSubtotal;

  const deliveryFee = isSplit
    ? comparison.splitCart.deliveryFees
    : selectedStoreCard.deliveryFee;

  const mrpSavings = selectedStoreCard ? selectedStoreCard.totalSavingsVsMrp : 0;
  const splitExtra = isSplit
    ? Math.max(0, comparison.splitCart.extraSavingsVsBestSingle)
    : 0;
  const totalSavingsAchieved = optimizationSavings + mrpSavings + splitExtra;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            {isSplit ? (
              <Layers className="h-5 w-5 text-indigo-600" />
            ) : (
              <Store className="h-5 w-5 text-emerald-600" />
            )}
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Checkout Simulation Summary
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmed(false);
              onClose();
            }}
            aria-label="Close checkout modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {confirmed ? (
            <div className="py-6 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Simulated Order Confirmed!
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Your SmartCart order of{" "}
                <strong className="font-mono text-slate-900 dark:text-white">
                  {formatINR(finalTotal)}
                </strong>{" "}
                is scheduled via{" "}
                <strong>
                  {isSplit
                    ? "Smart Split-Cart"
                    : selectedStoreCard.store.name}
                </strong>
                . You saved{" "}
                <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                  {formatINR(totalSavingsAchieved)}
                </strong>
                !
              </p>
              <button
                type="button"
                onClick={() => {
                  setConfirmed(false);
                  onClose();
                }}
                className="mt-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 dark:bg-emerald-600"
              >
                Back to SmartCart
              </button>
            </div>
          ) : (
            <>
              {/* Savings Hero */}
              <div className="rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-4 dark:border-emerald-900/60 dark:from-emerald-950/40 dark:to-teal-950/30">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Total SmartCart Savings Achieved
                </p>
                <p className="mt-1 font-mono text-3xl font-extrabold text-emerald-700 dark:text-emerald-300">
                  {formatINR(totalSavingsAchieved)}
                </p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-emerald-800/80 dark:text-emerald-300/80">
                  <span>MRP Discounts: {formatINR(mrpSavings)}</span>
                  {optimizationSavings > 0 && (
                    <span>• Budget Swaps: {formatINR(optimizationSavings)}</span>
                  )}
                  {splitExtra > 0 && (
                    <span>• Split-Cart Gain: {formatINR(splitExtra)}</span>
                  )}
                </div>
              </div>

              {/* Fulfillment Strategy */}
              <div className="space-y-2 rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">
                    Fulfillment Mode
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {isSplit
                      ? `Smart Split-Cart (${comparison.splitCart.storeBreakdowns.length} stores)`
                      : selectedStoreCard.store.name}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">
                    Items Subtotal
                  </span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {formatINR(itemsSubtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">
                    Delivery Fee
                  </span>
                  <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    {deliveryFee === 0 ? "FREE" : formatINR(deliveryFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-base font-bold dark:border-slate-800">
                  <span className="text-slate-900 dark:text-white">
                    Payable Total
                  </span>
                  <span className="font-mono text-slate-900 dark:text-white">
                    {formatINR(finalTotal)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                <span>
                  Simulated checkout — no real payment is processed.
                </span>
              </div>

              <button
                type="button"
                onClick={() => setConfirmed(true)}
                className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                Place Simulated Order • {formatINR(finalTotal)}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
