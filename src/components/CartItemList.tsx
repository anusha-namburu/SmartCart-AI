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
