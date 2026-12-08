"use client";

import { Plus, Sparkles } from "lucide-react";
import { ProductAvatar } from "@/components/ProductAvatar";
import { ProductDTO } from "@/lib/types";
import { formatINR } from "@/lib/utils";

interface RecommendationsShelfProps {
  recommendations: Array<{ product: ProductDTO; reason: string }>;
  onAddProduct: (productId: string) => void;
}

export function RecommendationsShelf({
  recommendations,
  onAddProduct,
}: RecommendationsShelfProps) {
  if (recommendations.length === 0) return null;

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Frequently Paired Add-Ons
          </h2>
        </div>
        <span className="text-xs text-slate-400">
          Tailored to items in your cart
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {recommendations.map(({ product, reason }) => (
          <div
            key={product.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 transition hover:border-emerald-300 hover:bg-white dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-emerald-800 dark:hover:bg-slate-900"
          >
            <div className="flex items-start gap-2.5">
              <ProductAvatar
                category={product.category}
                slug={product.slug}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                  {product.name}
                </p>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {product.brand} • {product.packageSize}
                </p>
                <p className="mt-1 truncate text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  {reason}
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-slate-200/60 pt-2 dark:border-slate-800">
              <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                {formatINR(product.bestPrice)}
              </span>
              <button
                type="button"
                onClick={() => onAddProduct(product.id)}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-600 dark:bg-slate-800 dark:hover:bg-emerald-600"
              >
                <Plus className="h-3 w-3" />
                Add
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
