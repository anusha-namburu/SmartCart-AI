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
