"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Store } from "lucide-react";
import { ProductAvatar } from "@/components/ProductAvatar";
import { matchesDietaryFilters } from "@/lib/catalog";
import { CategoryName, DietaryFilter, ProductDTO } from "@/lib/types";
import { cn, formatINR, formatUnitPrice } from "@/lib/utils";

const CATEGORIES: Array<"All" | CategoryName> = [
  "All",
  "Fresh Produce",
  "Dairy & Eggs",
  "Grains & Staples",
  "Proteins & Meat",
  "Pantry & Oils",
  "Snacks & Beverages",
];

interface CatalogBrowserProps {
  products: ProductDTO[];
  dietaryFilters: DietaryFilter[];
  cartProductIds: Set<string>;
  onAddProduct: (productId: string) => void;
}

export function CatalogBrowser({
  products,
  dietaryFilters,
  cartProductIds,
  onAddProduct,
}: CatalogBrowserProps) {
  const [category, setCategory] = useState<"All" | CategoryName>("All");
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false);

  const hardFilters = dietaryFilters.filter((f) => f !== "Organic Preferred");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (hardFilters.length > 0 && !matchesDietaryFilters(p, hardFilters)) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.packageSize}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, category, hardFilters, search]);

  const displayed = showAll ? filtered : filtered.slice(0, 9);

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Store className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Grocery Catalog Explorer
          </h2>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {filtered.length} products
          </span>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search milk, rice, olive oil..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={cn(
              "rounded-lg px-2.5 py-1 text-xs font-semibold transition",
              category === cat
                ? "bg-emerald-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {displayed.map((p) => {
          const inCart = cartProductIds.has(p.id);
          const bestSp = p.prices.find((sp) => sp.storeSlug === p.bestStoreSlug);
          return (
            <div
              key={p.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/40 p-3 transition hover:border-emerald-300 hover:bg-white dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-emerald-800 dark:hover:bg-slate-900"
            >
              <div className="flex items-start gap-2.5">
                <ProductAvatar category={p.category} slug={p.slug} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                    {p.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {p.brand} • {p.packageSize}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-1">
                    <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {p.brandTier}
                    </span>
                    {bestSp && (
                      <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400">
                        {formatUnitPrice(bestSp.unitPricePer100, p.packageUnit)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-200/60 pt-2 dark:border-slate-800">
                <div>
                  <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                    {formatINR(p.bestPrice)}
                  </span>
                  <span className="ml-1 text-[10px] text-slate-400">best</span>
                </div>
                <button
                  type="button"
                  onClick={() => onAddProduct(p.id)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition",
                    inCart
                      ? "border border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : "bg-slate-900 text-white hover:bg-emerald-600 dark:bg-slate-800 dark:hover:bg-emerald-600"
                  )}
                >
                  <Plus className="h-3 w-3" />
                  {inCart ? "Add +1" : "Add"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length > 9 && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {showAll
              ? "Show fewer items"
              : `Show all ${filtered.length} matching products`}
          </button>
        </div>
      )}
    </section>
  );
}
