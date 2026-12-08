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
