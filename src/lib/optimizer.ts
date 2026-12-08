import { getBestUnitPrice, matchesDietaryFilters } from "@/lib/catalog";
import {
  CartItemInput,
  CartSwapDiff,
  DietaryFilter,
  OptimizationResult,
  ProductDTO,
  StoreComparisonCard,
  StoreComparisonResponse,
  StoreDTO,
  SubstitutionOption,
} from "@/lib/types";

const CATEGORY_PRIORITY: Record<string, number> = {
  "Dairy & Eggs": 10,
  "Fresh Produce": 9,
  "Grains & Staples": 9,
  "Proteins & Meat": 8,
  "Pantry & Oils": 6,
  "Snacks & Beverages": 3,
};

const DIETARY_CROSS_GROUP_FALLBACK: Record<string, string[]> = {
  chicken_breast: ["paneer_pack", "tofu_pack", "chickpeas_pack"],
  eggs_pack: ["tofu_pack", "paneer_pack"],
  milk_1l: ["almond_milk"],
  whey_protein: ["tofu_pack", "paneer_pack"],
};

export function optimizeCartForBudget(
  items: CartItemInput[],
  catalog: ProductDTO[],
  targetBudget: number,
  dietaryFilters: DietaryFilter[]
): OptimizationResult {
  const productById = new Map(catalog.map((p) => [p.id, p]));
  const working: Array<{ product: ProductDTO; quantity: number }> = [];
  const swaps: CartSwapDiff[] = [];
  const trimmedItems: OptimizationResult["trimmedItems"] = [];
  const notes: string[] = [];

  let originalTotal = 0;

  for (const item of items) {
    const prod = productById.get(item.productId);
    if (!prod || item.quantity <= 0) continue;
    originalTotal += prod.bestPrice * item.quantity;
    working.push({ product: prod, quantity: item.quantity });
  }

  // Step 1: Enforce hard dietary filters by swapping non-compliant items
  const hardFilters = dietaryFilters.filter((f) => f !== "Organic Preferred");
  if (hardFilters.length > 0) {
    for (let i = 0; i < working.length; i++) {
      const entry = working[i];
      if (matchesDietaryFilters(entry.product, hardFilters)) continue;

      const sameGroupCompliant = catalog
        .filter(
          (c) =>
            c.id !== entry.product.id &&
            c.substitutionGroup === entry.product.substitutionGroup &&
            matchesDietaryFilters(c, hardFilters)
        )
        .sort((a, b) => a.bestPrice - b.bestPrice);

      const fallbackGroups =
        DIETARY_CROSS_GROUP_FALLBACK[entry.product.substitutionGroup] ?? [];
      const crossGroupCompliant = catalog
        .filter(
          (c) =>
            fallbackGroups.includes(c.substitutionGroup) &&
            matchesDietaryFilters(c, hardFilters)
        )
        .sort((a, b) => a.bestPrice - b.bestPrice);

      const replacement = sameGroupCompliant[0] ?? crossGroupCompliant[0];
      if (replacement) {
        const saved =
          (entry.product.bestPrice - replacement.bestPrice) * entry.quantity;
        swaps.push({
          fromProductId: entry.product.id,
          fromName: entry.product.name,
          fromBrand: entry.product.brand,
          fromBrandTier: entry.product.brandTier,
          fromPrice: entry.product.bestPrice,
          toProductId: replacement.id,
          toName: replacement.name,
          toBrand: replacement.brand,
          toBrandTier: replacement.brandTier,
          toPrice: replacement.bestPrice,
          quantity: entry.quantity,
          savedAmount: saved,
          reason: `Swapped for ${hardFilters.join(" & ")} compliance`,
        });
        working[i] = { product: replacement, quantity: entry.quantity };
      }
    }
  }

  const calcTotal = () =>
    working.reduce((sum, w) => sum + w.product.bestPrice * w.quantity, 0);

  // Step 2: Greedy value-preserving brand/pack swaps until within budget
  const organicPreferred = dietaryFilters.includes("Organic Preferred");
  let guard = 0;

  while (calcTotal() > targetBudget && guard < 40) {
    guard++;
    let bestCandidate: {
      index: number;
      replacement: ProductDTO;
      newQty: number;
      savings: number;
      score: number;
      reason: string;
    } | null = null;

    for (let i = 0; i < working.length; i++) {
      const entry = working[i];
      const currentLineCost = entry.product.bestPrice * entry.quantity;
      const currentUnitPrice = getBestUnitPrice(entry.product);

      const candidates = catalog.filter(
        (c) =>
          c.id !== entry.product.id &&
          c.substitutionGroup === entry.product.substitutionGroup &&
          matchesDietaryFilters(c, hardFilters)
      );

      for (const cand of candidates) {
        // Check if bulk pack can replace multiple units of smaller pack
        let candQty = entry.quantity;
        if (
          cand.packageValue >= entry.product.packageValue * 1.8 &&
          entry.quantity >= 2
        ) {
          candQty = Math.max(
            1,
            Math.round(
              (entry.product.packageValue * entry.quantity) / cand.packageValue
            )
          );
        }

        const candLineCost = cand.bestPrice * candQty;
        const savings = currentLineCost - candLineCost;
        if (savings <= 0) continue;

        const candUnitPrice = getBestUnitPrice(cand);
        const unitImprovement =
          currentUnitPrice > 0
            ? (currentUnitPrice - candUnitPrice) / currentUnitPrice
            : 0;

        // Higher score = better swap (high savings + better unit economics)
        let penalty = 1;
        if (
          organicPreferred &&
          entry.product.brandTier === "Premium / Organic" &&
          cand.brandTier !== "Premium / Organic"
        ) {
          penalty = 1.6;
        }
        const score = (savings * (1 + Math.max(0, unitImprovement))) / penalty;

        let reason = `Switched from ${entry.product.brandTier} to ${cand.brandTier}`;
        if (cand.packageValue > entry.product.packageValue && candQty < entry.quantity) {
          reason = `Consolidated into ${cand.packageSize} bulk pack`;
        } else if (candUnitPrice < currentUnitPrice) {
          const pct = Math.round(
            ((currentUnitPrice - candUnitPrice) / currentUnitPrice) * 100
          );
          reason = `${cand.brandTier} saves ${pct}% per unit`;
        }

        if (!bestCandidate || score > bestCandidate.score) {
          bestCandidate = {
            index: i,
            replacement: cand,
            newQty: candQty,
            savings,
            score,
            reason,
          };
        }
      }
    }

    if (!bestCandidate) break;

    const prev = working[bestCandidate.index];
    swaps.push({
      fromProductId: prev.product.id,
      fromName: prev.product.name,
      fromBrand: prev.product.brand,
      fromBrandTier: prev.product.brandTier,
      fromPrice: prev.product.bestPrice,
      toProductId: bestCandidate.replacement.id,
      toName: bestCandidate.replacement.name,
      toBrand: bestCandidate.replacement.brand,
      toBrandTier: bestCandidate.replacement.brandTier,
      toPrice: bestCandidate.replacement.bestPrice,
      quantity: bestCandidate.newQty,
      savedAmount: bestCandidate.savings,
      reason: bestCandidate.reason,
    });
    working[bestCandidate.index] = {
      product: bestCandidate.replacement,
      quantity: bestCandidate.newQty,
    };
  }

  // Step 3: If still over budget, trim discretionary snacks / reduce quantities via greedy knapsack density
  let trimGuard = 0;
  while (calcTotal() > targetBudget && trimGuard < 30 && working.length > 0) {
    trimGuard++;
    // Rank items by lowest value-density (category priority / unit cost)
    let trimIndex = -1;
    let lowestUtilityScore = Infinity;

    for (let i = 0; i < working.length; i++) {
      const entry = working[i];
      const priority = CATEGORY_PRIORITY[entry.product.category] ?? 5;
      // Reducing quantity > 1 has much lower utility loss than removing an item completely
      const qtyMultiplier = entry.quantity > 1 ? 0.55 : 1.0;
      const utilityDensity =
        (priority * qtyMultiplier) / Math.max(1, entry.product.bestPrice);
      if (utilityDensity < lowestUtilityScore) {
        lowestUtilityScore = utilityDensity;
        trimIndex = i;
      }
    }

    if (trimIndex === -1) break;
    const target = working[trimIndex];
    const oldQty = target.quantity;
    const newQty = oldQty - 1;
    const saved = target.product.bestPrice;

    trimmedItems.push({
      productId: target.product.id,
