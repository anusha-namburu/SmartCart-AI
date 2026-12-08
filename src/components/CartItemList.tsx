"use client";

import { ArrowLeftRight, Minus, Plus, ShoppingBasket, Trash2 } from "lucide-react";
import { ProductAvatar } from "@/components/ProductAvatar";
import { CartItemInput, ProductDTO } from "@/lib/types";
import { cn, formatINR, formatUnitPrice } from "@/lib/utils";

interface CartItemListProps {
  items: Array<CartItemInput & { reason?: string }>;
  productsById: Map<string, ProductDTO>;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onOpenSubstitutions: (productId: string) => void;
  onClearCart: () => void;
}

const TIER_BADGE: Record<string, string> = {
  "Store Value":
    "bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/60",
  "Popular Brand":
    "bg-sky-50 text-sky-700 ring-sky-200/80 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-800/60",
  "Premium / Organic":
    "bg-purple-50 text-purple-700 ring-purple-200/80 dark:bg-purple-950/60 dark:text-purple-300 dark:ring-purple-800/60",
};

export function CartItemList({
  items,
  productsById,
  onUpdateQuantity,
  onRemoveItem,
  onOpenSubstitutions,
  onClearCart,
}: CartItemListProps) {
  const resolved = items
    .map((item) => ({
      ...item,
      product: productsById.get(item.productId),
    }))
    .filter(
      (entry): entry is CartItemInput & { reason?: string; product: ProductDTO } =>
        Boolean(entry.product)
    );

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5 dark:border-slate-800 sm:px-5">
        <div className="flex items-center gap-2">
          <ShoppingBasket className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Your Smart Basket
          </h2>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {resolved.reduce((sum, r) => sum + r.quantity, 0)} items
          </span>
        </div>

        {resolved.length > 0 && (
          <button
            type="button"
            onClick={onClearCart}
            className="text-xs font-medium text-slate-400 transition hover:text-rose-600 dark:hover:text-rose-400"
          >
            Clear basket
          </button>
        )}
      </div>

      {resolved.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
            <ShoppingBasket className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Your SmartCart is empty
          </p>
          <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
            Use the AI Prompt Bar above or browse the grocery catalog below to
            start comparing prices across stores.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {resolved.map(({ product, quantity, reason }) => {
            const bestSp =
              product.prices.find((p) => p.storeSlug === product.bestStoreSlug) ??
              product.prices[0];
            const lineTotal = product.bestPrice * quantity;

            return (
              <div
                key={product.id}
                className="flex flex-col gap-3 px-4 py-3.5 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <ProductAvatar
                    category={product.category}
                    slug={product.slug}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {product.name}
                      </h3>
                      <span
                        className={cn(
                          "rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1",
                          TIER_BADGE[product.brandTier] ??
                            "bg-slate-100 text-slate-700 ring-slate-200"
                        )}
                      >
                        {product.brandTier}
                      </span>
                    </div>

                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-slate-600 dark:text-slate-300">
                        {product.brand}
                      </span>
                      <span>•</span>
                      <span>{product.packageSize}</span>
                      {bestSp && (
                        <>
                          <span>•</span>
                          <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                            {formatUnitPrice(
                              bestSp.unitPricePer100,
                              product.packageUnit
                            )}
                          </span>
                        </>
                      )}
                    </div>

                    {(product.nutritionHighlight || reason) && (
                      <p className="mt-1 truncate text-[11px] text-slate-400 dark:text-slate-500">
                        {reason ?? product.nutritionHighlight}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pl-13 sm:justify-end sm:pl-0">
                  <button
                    type="button"
                    onClick={() => onOpenSubstitutions(product.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    Swap / Save
                  </button>

                  {/* Quantity stepper */}
                  <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(product.id, -1)}
                      aria-label={`Decrease quantity of ${product.name}`}
                      className="p-1.5 text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center font-mono text-xs font-bold text-slate-900 dark:text-white">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(product.id, 1)}
                      aria-label={`Increase quantity of ${product.name}`}
                      className="p-1.5 text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="min-w-[60px] text-right">
                    <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                      {formatINR(lineTotal)}
                    </p>
                    <p className="font-mono text-[10px] text-slate-400">
                      {formatINR(product.bestPrice)} ea
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(product.id)}
                    aria-label={`Remove ${product.name}`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
