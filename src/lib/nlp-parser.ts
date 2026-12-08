import { matchesDietaryFilters } from "@/lib/catalog";
import { CartItemInput, DietaryFilter, ProductDTO } from "@/lib/types";

export interface GeneratedListResult {
  items: Array<CartItemInput & { reason: string }>;
  targetBudget: number;
  dietaryFilters: DietaryFilter[];
  summary: string;
  aiMode: "gemini" | "fallback";
  fallbackReason?: string;
}

const KEYWORD_TO_SUBGROUPS: Array<{
  keywords: string[];
  subGroups: string[];
  qty?: number;
  reason: string;
}> = [
  {
    keywords: ["milk", "dairy", "chai", "tea", "coffee", "breakfast", "weekly"],
    subGroups: ["milk_1l"],
    qty: 2,
    reason: "Daily milk essential",
  },
  {
    keywords: ["paneer", "vegetarian", "veg", "protein", "gym", "dinner", "curry"],
    subGroups: ["paneer_pack"],
    qty: 2,
    reason: "High-protein vegetarian staple",
  },
  {
    keywords: ["egg", "eggs", "gym", "protein", "breakfast", "keto"],
    subGroups: ["eggs_pack"],
    qty: 1,
    reason: "Lean breakfast & meal-prep protein",
  },
  {
    keywords: ["chicken", "meat", "gym", "protein", "meal prep", "keto"],
    subGroups: ["chicken_breast"],
    qty: 2,
    reason: "High-protein lean meat for meal prep",
  },
  {
    keywords: ["tofu", "vegan", "plant", "protein"],
    subGroups: ["tofu_pack"],
    qty: 2,
    reason: "Plant-based protein powerhouse",
  },
  {
    keywords: ["yogurt", "curd", "dahi", "gut", "gym", "protein", "breakfast"],
    subGroups: ["yogurt_pack"],
    qty: 1,
    reason: "Probiotic dairy & protein boost",
  },
  {
    keywords: ["oat", "oats", "breakfast", "gym", "healthy", "weekly"],
    subGroups: ["oats_pack"],
    qty: 1,
    reason: "Slow-release breakfast complex carbs",
  },
  {
    keywords: ["bread", "toast", "breakfast", "family"],
    subGroups: ["bread_loaf"],
    qty: 1,
    reason: "Morning toast essential",
  },
  {
    keywords: ["butter", "toast", "breakfast", "keto"],
    subGroups: ["butter_pack"],
    qty: 1,
    reason: "Breakfast & cooking staple",
  },
  {
    keywords: ["rice", "basmati", "weekly", "family", "lunch", "dinner", "staple"],
    subGroups: ["rice_basmati"],
    qty: 1,
    reason: "Everyday grain staple",
  },
  {
    keywords: ["atta", "wheat", "roti", "family", "pantry", "restock", "staple"],
    subGroups: ["atta_wheat"],
    qty: 1,
    reason: "Whole wheat flour pantry restock",
  },
  {
    keywords: ["dal", "lentil", "vegetarian", "veg", "weekly", "family", "pantry", "restock"],
    subGroups: ["toor_dal"],
    qty: 1,
    reason: "Protein-rich everyday dal",
  },
  {
    keywords: ["pasta", "penne", "italian", "dinner"],
    subGroups: ["pasta_pack", "pasta_sauce"],
    qty: 1,
    reason: "Quick Italian dinner base",
  },
  {
    keywords: ["tomato", "tomatoes", "weekly", "veg", "vegetarian", "curry", "salad"],
    subGroups: ["tomatoes_pack"],
    qty: 1,
    reason: "Fresh daily cooking produce",
  },
  {
    keywords: ["onion", "onions", "weekly", "veg", "vegetarian", "curry", "family"],
    subGroups: ["onions_pack"],
    qty: 1,
    reason: "Essential kitchen vegetable",
  },
  {
    keywords: ["spinach", "palak", "greens", "veg", "vegetarian", "gym", "salad", "keto"],
    subGroups: ["spinach_pack"],
    qty: 1,
    reason: "Iron-rich leafy greens",
  },
  {
    keywords: ["broccoli", "greens", "gym", "meal prep", "keto", "salad"],
    subGroups: ["broccoli_pack"],
    qty: 1,
