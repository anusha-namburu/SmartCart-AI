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
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Current Product */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Currently in Cart
            </span>
            <div className="mt-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <ProductAvatar
                  category={product.category}
                  slug={product.slug}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {product.name}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {product.brand} • {product.packageSize}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                  {formatINR(product.bestPrice)}
                </p>
                {currentBestSp && (
                  <p className="font-mono text-[10px] text-slate-500">
                    {formatUnitPrice(
                      currentBestSp.unitPricePer100,
                      product.packageUnit
                    )}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Alternatives */}
          <div>
            <h3 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
              Smarter Alternatives
            </h3>

            {loading ? (
              <div className="flex items-center justify-center py-12 text-slate-400">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : options.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400 dark:border-slate-800">
                No alternative packs or brands available for this item under
                active dietary filters.
              </p>
            ) : (
              <div className="space-y-3">
                {options.map((opt) => {
                  const sp =
                    opt.product.prices.find(
                      (p) => p.storeSlug === opt.product.bestStoreSlug
                    ) ?? opt.product.prices[0];
                  const isSavings = opt.priceDiff < 0;

                  return (
                    <div
                      key={opt.product.id}
                      className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs transition hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-emerald-700"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1",
                            BADGE_COLORS[opt.badge]
                          )}
                        >
                          {opt.badge}
                        </span>
                        <span
                          className={cn(
                            "font-mono text-xs font-bold",
                            isSavings
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-amber-600 dark:text-amber-400"
                          )}
                        >
                          {isSavings
                            ? `-${formatINR(Math.abs(opt.priceDiff))}`
                            : `+${formatINR(opt.priceDiff)}`}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <ProductAvatar
                            category={opt.product.category}
                            slug={opt.product.slug}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                              {opt.product.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {opt.product.brand} • {opt.product.packageSize} •{" "}
                              {opt.product.brandTier}
                            </p>
                            <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                              {opt.reason}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                            {formatINR(opt.product.bestPrice)}
                          </p>
                          {sp && (
                            <p className="font-mono text-[10px] text-slate-500">
                              {formatUnitPrice(
                                sp.unitPricePer100,
                                opt.product.packageUnit
                              )}
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onApplySwap(product.id, opt.product.id);
                          onClose();
                        }}
                        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Swap Into Cart
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
