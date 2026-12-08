"use client";

import {
  Apple,
  Beef,
  Coffee,
  Droplets,
  Egg,
  Leaf,
  Milk,
  ShoppingBag,
  Wheat,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductAvatarProps {
  category: string;
  slug?: string;
  size?: "sm" | "md" | "lg";
}

const CATEGORY_STYLE: Record<
  string,
  { bg: string; text: string; ring: string }
> = {
  "Fresh Produce": {
    bg: "bg-emerald-50 dark:bg-emerald-950/60",
    text: "text-emerald-600 dark:text-emerald-400",
    ring: "ring-emerald-200/70 dark:ring-emerald-800/50",
  },
  "Dairy & Eggs": {
    bg: "bg-sky-50 dark:bg-sky-950/60",
    text: "text-sky-600 dark:text-sky-400",
    ring: "ring-sky-200/70 dark:ring-sky-800/50",
  },
  "Grains & Staples": {
    bg: "bg-amber-50 dark:bg-amber-950/60",
    text: "text-amber-600 dark:text-amber-400",
    ring: "ring-amber-200/70 dark:ring-amber-800/50",
  },
  "Proteins & Meat": {
    bg: "bg-rose-50 dark:bg-rose-950/60",
    text: "text-rose-600 dark:text-rose-400",
    ring: "ring-rose-200/70 dark:ring-rose-800/50",
  },
  "Pantry & Oils": {
    bg: "bg-orange-50 dark:bg-orange-950/60",
    text: "text-orange-600 dark:text-orange-400",
    ring: "ring-orange-200/70 dark:ring-orange-800/50",
  },
  "Snacks & Beverages": {
    bg: "bg-violet-50 dark:bg-violet-950/60",
    text: "text-violet-600 dark:text-violet-400",
    ring: "ring-violet-200/70 dark:ring-violet-800/50",
  },
};

export function ProductAvatar({
  category,
  slug = "",
  size = "md",
}: ProductAvatarProps) {
  const style = CATEGORY_STYLE[category] ?? {
    bg: "bg-slate-100 dark:bg-slate-800",
    text: "text-slate-600 dark:text-slate-300",
    ring: "ring-slate-200 dark:ring-slate-700",
  };

  const sizeClass =
    size === "sm"
      ? "h-8 w-8 rounded-lg"
      : size === "lg"
        ? "h-12 w-12 rounded-xl"
        : "h-10 w-10 rounded-xl";

  const iconClass =
    size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-5 w-5";

  const renderIcon = () => {
    if (slug.includes("egg")) return <Egg className={iconClass} />;
    if (slug.includes("spinach") || slug.includes("broccoli") || slug.includes("tofu"))
      return <Leaf className={iconClass} />;
    switch (category) {
      case "Fresh Produce":
        return <Apple className={iconClass} />;
      case "Dairy & Eggs":
        return <Milk className={iconClass} />;
      case "Grains & Staples":
        return <Wheat className={iconClass} />;
      case "Proteins & Meat":
        return <Beef className={iconClass} />;
      case "Pantry & Oils":
        return <Droplets className={iconClass} />;
      case "Snacks & Beverages":
        return <Coffee className={iconClass} />;
      default:
        return <ShoppingBag className={iconClass} />;
    }
  };

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center ring-1",
        sizeClass,
        style.bg,
        style.text,
        style.ring
      )}
    >
      {renderIcon()}
    </div>
  );
}
