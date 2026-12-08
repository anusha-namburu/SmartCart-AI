"use client";

import { useEffect, useState } from "react";
import { ArrowLeftRight, Check, Loader2, Sparkles, X } from "lucide-react";
import { ProductAvatar } from "@/components/ProductAvatar";
import { DietaryFilter, ProductDTO, SubstitutionOption } from "@/lib/types";
import { cn, formatINR, formatUnitPrice } from "@/lib/utils";

interface SubstitutionDrawerProps {
  product: ProductDTO | null;
  dietaryFilters: DietaryFilter[];
  onClose: () => void;
  onApplySwap: (fromProductId: string, toProductId: string) => void;
}

const BADGE_COLORS: Record<SubstitutionOption["badge"], string> = {
  "Cheaper Store Brand":
    "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800",
  "Bulk Value Pack":
    "bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-800",
  "Healthier Option":
    "bg-lime-50 text-lime-700 ring-lime-200 dark:bg-lime-950/60 dark:text-lime-300 dark:ring-lime-800",
  "Smart Alternative":
    "bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700",
};

export function SubstitutionDrawer({
  product,
  dietaryFilters,
  onClose,
  onApplySwap,
}: SubstitutionDrawerProps) {
  const [options, setOptions] = useState<SubstitutionOption[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!product) return;
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams({
      substituteFor: product.id,
      dietary: dietaryFilters.join(","),
    });
    fetch(`/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setOptions(data.substitutions ?? []);
        }
      })
      .catch(() => {
        if (!cancelled) setOptions([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [product, dietaryFilters]);

  if (!product) return null;

  const currentBestSp =
    product.prices.find((p) => p.storeSlug === product.bestStoreSlug) ??
    product.prices[0];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Smart Substitutions
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close substitution drawer"
