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
    reason: "High-fiber meal-prep veggie",
  },
  {
    keywords: ["banana", "bananas", "fruit", "breakfast", "gym", "smoothie"],
    subGroups: ["bananas_pack"],
    qty: 1,
    reason: "Quick pre-workout potassium",
  },
  {
    keywords: ["apple", "apples", "fruit", "family", "snack", "weekly"],
    subGroups: ["apples_pack"],
    qty: 1,
    reason: "Fresh fruit snack",
  },
  {
    keywords: ["avocado", "keto", "salad", "healthy"],
    subGroups: ["avocado_pack"],
    qty: 1,
    reason: "Healthy fats for salads & toast",
  },
  {
    keywords: ["olive", "oil", "pantry", "restock", "keto", "salad", "pasta"],
    subGroups: ["olive_oil"],
    qty: 1,
    reason: "Heart-healthy cooking & dressing oil",
  },
  {
    keywords: ["ghee", "pantry", "restock", "family", "weekly"],
    subGroups: ["ghee_pack"],
    qty: 1,
    reason: "Traditional cooking fat",
  },
  {
    keywords: ["peanut", "peanut butter", "gym", "breakfast", "protein", "snack"],
    subGroups: ["peanut_butter"],
    qty: 1,
    reason: "Calorie & protein dense spread",
  },
  {
    keywords: ["almond", "almonds", "nuts", "snack", "gym", "keto", "breakfast"],
    subGroups: ["almonds_pack"],
    qty: 1,
    reason: "Healthy protein & crunch",
  },
  {
    keywords: ["coffee", "brew", "morning", "breakfast", "pantry"],
    subGroups: ["coffee_pack"],
    qty: 1,
    reason: "Morning coffee restock",
  },
  {
    keywords: ["tea", "chai", "breakfast", "family", "pantry", "restock"],
    subGroups: ["tea_pack"],
    qty: 1,
    reason: "Daily tea pantry staple",
  },
  {
    keywords: ["honey", "breakfast", "pantry", "oats"],
    subGroups: ["honey_pack"],
    qty: 1,
    reason: "Natural breakfast sweetener",
  },
  {
    keywords: ["protein bar", "snack", "gym", "meal prep"],
    subGroups: ["protein_snack"],
    qty: 1,
    reason: "Convenient 20g protein snack",
  },
  {
    keywords: ["cheese", "cheddar", "keto", "pasta", "breakfast"],
    subGroups: ["cheese_pack"],
    qty: 1,
    reason: "High-protein dairy topper",
  },
];

function extractBudget(prompt: string): number {
  const match = prompt.match(
    /(?:₹|rs\.?|inr|under|below|budget|max)\s*[^\d\s]{0,3}\s*([\d,]+)/i
  );
  if (match && match[1]) {
    const parsed = parseInt(match[1].replace(/,/g, ""), 10);
    if (!Number.isNaN(parsed) && parsed >= 200 && parsed <= 50000) {
      return parsed;
    }
  }
  const fallbackNum = prompt.match(/\b(\d[\d,]{2,5})\b/);
  if (fallbackNum && fallbackNum[1]) {
    const parsed = parseInt(fallbackNum[1].replace(/,/g, ""), 10);
    if (parsed >= 300 && parsed <= 25000) return parsed;
  }
  return 2500;
}

function extractDietaryFilters(prompt: string): DietaryFilter[] {
  const lower = prompt.toLowerCase();
  const filters: DietaryFilter[] = [];
  if (/\b(vegan|plant[- ]based)\b/.test(lower)) {
    filters.push("Vegan");
    filters.push("Vegetarian Only");
  } else if (/\b(vegetarian|veg|meatless)\b/.test(lower)) {
    filters.push("Vegetarian Only");
  }
  if (/\b(high[- ]protein|protein|gym|workout|muscle|bodybuilding)\b/.test(lower)) {
    filters.push("High Protein");
  }
  if (/\b(organic|clean|farm[- ]fresh)\b/.test(lower)) {
    filters.push("Organic Preferred");
  }
  if (/\b(gluten[- ]free|celiac)\b/.test(lower)) {
    filters.push("Gluten-Free");
  }
  return Array.from(new Set(filters));
}

export function parsePromptWithLocalNLP(
  prompt: string,
  catalog: ProductDTO[],
  fallbackReason?: string
): GeneratedListResult {
  const lower = prompt.toLowerCase();
  const targetBudget = extractBudget(prompt);
  const dietaryFilters = extractDietaryFilters(prompt);
  const hardFilters = dietaryFilters.filter((f) => f !== "Organic Preferred");
  const preferOrganic = dietaryFilters.includes("Organic Preferred");

  const chosenBySubGroup = new Map<
    string,
    { product: ProductDTO; quantity: number; reason: string }
  >();

  for (const rule of KEYWORD_TO_SUBGROUPS) {
    const matched = rule.keywords.some((kw) => lower.includes(kw));
    if (!matched) continue;

    for (const subGroup of rule.subGroups) {
      if (chosenBySubGroup.has(subGroup)) continue;

      const candidates = catalog
        .filter(
          (p) =>
            p.substitutionGroup === subGroup &&
            matchesDietaryFilters(p, hardFilters)
        )
        .sort((a, b) => {
          if (preferOrganic) {
            if (
              a.brandTier === "Premium / Organic" &&
              b.brandTier !== "Premium / Organic"
            )
              return -1;
            if (
              b.brandTier === "Premium / Organic" &&
              a.brandTier !== "Premium / Organic"
            )
              return 1;
          }
          // Default to Popular Brand first so the Budget Optimizer has room to demonstrate Store Value swaps
          const tierOrder = {
            "Popular Brand": 0,
            "Premium / Organic": 1,
            "Store Value": 2,
          };
          return tierOrder[a.brandTier] - tierOrder[b.brandTier];
        });

      if (candidates[0]) {
        chosenBySubGroup.set(subGroup, {
          product: candidates[0],
          quantity: rule.qty ?? 1,
          reason: rule.reason,
        });
      }
    }
  }

  // Ensure a well-rounded baseline basket if prompt is very short/generic
  if (chosenBySubGroup.size < 4) {
    const defaultGroups = [
      "milk_1l",
      "tomatoes_pack",
      "onions_pack",
      "rice_basmati",
      "toor_dal",
      "oats_pack",
      "paneer_pack",
    ];
    for (const sg of defaultGroups) {
      if (chosenBySubGroup.has(sg)) continue;
      const cand = catalog.find(
        (p) =>
          p.substitutionGroup === sg && matchesDietaryFilters(p, hardFilters)
      );
      if (cand) {
        chosenBySubGroup.set(sg, {
          product: cand,
          quantity: 1,
          reason: "Essential grocery staple",
        });
      }
      if (chosenBySubGroup.size >= 7) break;
    }
  }

  // Cap at ~10 items so basket is crisp and easy to optimize
  const entries = Array.from(chosenBySubGroup.values()).slice(0, 10);

  return {
    items: entries.map((e) => ({
      productId: e.product.id,
      quantity: e.quantity,
      reason: e.reason,
    })),
    targetBudget,
    dietaryFilters,
    summary: `Built a ${entries.length}-item smart basket targeting ₹${targetBudget.toLocaleString("en-IN")}${dietaryFilters.length ? ` (${dietaryFilters.join(", ")})` : ""}.`,
    aiMode: "fallback",
    fallbackReason,
  };
}
