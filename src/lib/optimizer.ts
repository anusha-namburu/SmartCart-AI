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
      name: target.product.name,
      oldQty,
      newQty,
      savedAmount: saved,
      reason:
        newQty === 0
          ? `Removed lower-priority ${target.product.category} item to meet ₹${targetBudget} cap`
          : `Reduced quantity from ${oldQty} to ${newQty} to fit budget`,
    });

    if (newQty <= 0) {
      working.splice(trimIndex, 1);
    } else {
      working[trimIndex].quantity = newQty;
    }
  }

  // Merge duplicate products if bulk/dietary swaps produced two identical items
  const mergedMap = new Map<string, CartItemInput>();
  for (const w of working) {
    const existing = mergedMap.get(w.product.id);
    if (existing) {
      existing.quantity += w.quantity;
    } else {
      mergedMap.set(w.product.id, {
        productId: w.product.id,
        quantity: w.quantity,
      });
    }
  }

  const optimizedTotal = calcTotal();
  const totalSaved = Math.max(0, originalTotal - optimizedTotal);
  const withinBudget = optimizedTotal <= targetBudget;

  if (swaps.length > 0) {
    notes.push(
      `Swapped ${swaps.length} item${swaps.length > 1 ? "s" : ""} to high-value equivalents without compromising essentials.`
    );
  }
  if (trimmedItems.length > 0) {
    notes.push(
      `Adjusted ${trimmedItems.length} discretionary item${trimmedItems.length > 1 ? "s" : ""} to keep your basket under ₹${targetBudget.toLocaleString("en-IN")}.`
    );
  }
  if (swaps.length === 0 && trimmedItems.length === 0) {
    notes.push(
      withinBudget
        ? "Your basket is already optimized and within budget!"
        : "No cheaper alternatives found in the current catalog."
    );
  }

  return {
    optimizedItems: Array.from(mergedMap.values()),
    swaps,
    trimmedItems,
    originalTotal,
    optimizedTotal,
    totalSaved,
    withinBudget,
    budget: targetBudget,
    notes,
  };
}

export function compareStoresForCart(
  items: CartItemInput[],
  stores: StoreDTO[],
  catalog: ProductDTO[]
): StoreComparisonResponse {
  const productById = new Map(catalog.map((p) => [p.id, p]));
  const validItems = items
    .map((item) => ({
      product: productById.get(item.productId),
      quantity: item.quantity,
    }))
    .filter(
      (entry): entry is { product: ProductDTO; quantity: number } =>
        Boolean(entry.product) && entry.quantity > 0
    );

  const cards: StoreComparisonCard[] = stores.map((store) => {
    let itemsSubtotal = 0;
    let mrpTotal = 0;
    let availableCount = 0;
    const missingItems: StoreComparisonCard["missingItems"] = [];

    for (const { product, quantity } of validItems) {
      const storePrice = product.prices.find((p) => p.storeSlug === store.slug);
      if (storePrice && storePrice.inStock) {
        itemsSubtotal += storePrice.price * quantity;
        mrpTotal += storePrice.mrp * quantity;
        availableCount += 1;
      } else {
        // Find best in-stock replacement at THIS store in same substitutionGroup (or category)
        const sameGroupOptions = catalog
          .filter(
            (c) =>
              c.id !== product.id &&
              c.substitutionGroup === product.substitutionGroup
          )
          .map((c) => ({
            product: c,
            sp: c.prices.find((p) => p.storeSlug === store.slug && p.inStock),
          }))
          .filter((x) => Boolean(x.sp))
          .sort((a, b) => a.sp!.price - b.sp!.price);

        const sameCategoryOptions =
          sameGroupOptions.length > 0
            ? sameGroupOptions
            : catalog
                .filter((c) => c.id !== product.id && c.category === product.category)
                .map((c) => ({
                  product: c,
                  sp: c.prices.find((p) => p.storeSlug === store.slug && p.inStock),
                }))
                .filter((x) => Boolean(x.sp))
                .sort((a, b) => a.sp!.price - b.sp!.price);

        const rep = sameCategoryOptions[0];
        missingItems.push({
          productId: product.id,
          productName: product.name,
          quantity,
          replacement: rep
            ? {
                productId: rep.product.id,
                name: rep.product.name,
                brand: rep.product.brand,
                brandTier: rep.product.brandTier,
                packageSize: rep.product.packageSize,
                price: rep.sp!.price,
                priceDiff: rep.sp!.price - product.bestPrice,
              }
            : null,
        });
      }
    }

    const deliveryFee =
      itemsSubtotal === 0
        ? 0
        : itemsSubtotal >= store.freeDeliveryThreshold
          ? 0
          : store.deliveryFee;

    const freeDeliveryRemaining =
      itemsSubtotal === 0
        ? store.freeDeliveryThreshold
        : Math.max(0, store.freeDeliveryThreshold - itemsSubtotal);

    const totalWithDelivery = itemsSubtotal + deliveryFee;
    const totalSavingsVsMrp = Math.max(0, mrpTotal - itemsSubtotal);

    return {
      store,
      itemsSubtotal,
      deliveryFee,
      freeDeliveryRemaining,
      totalWithDelivery,
      mrpTotal,
      totalSavingsVsMrp,
      availableCount,
      totalRequestedCount: validItems.length,
      missingItems,
      isBestSingleStore: false,
      isCompleteBasket:
        validItems.length > 0 && availableCount === validItems.length,
    };
  });

  // Determine Best Single-Store
  const completeCards = cards.filter((c) => c.isCompleteBasket);
  const candidatePool =
    completeCards.length > 0
      ? completeCards
      : [...cards].sort((a, b) => b.availableCount - a.availableCount);

  let bestSingleCard: StoreComparisonCard | null = null;
  if (validItems.length > 0 && candidatePool.length > 0) {
    bestSingleCard = candidatePool.reduce((best, curr) => {
      if (curr.availableCount > best.availableCount && completeCards.length === 0) {
        return curr;
      }
      return curr.totalWithDelivery < best.totalWithDelivery ? curr : best;
    }, candidatePool[0]);
    bestSingleCard.isBestSingleStore = true;
  }

  // Smart Split-Cart calculation
  const allocations: StoreComparisonResponse["splitCart"]["allocations"] = [];
  const storeGroupMap = new Map<
    string,
    { store: StoreDTO; itemCount: number; subtotal: number }
  >();

  for (const { product, quantity } of validItems) {
    const inStockPrices = product.prices.filter((p) => p.inStock);
    const pool = inStockPrices.length > 0 ? inStockPrices : product.prices;
    const cheapest = pool.reduce(
      (min, curr) => (curr.price < min.price ? curr : min),
      pool[0]
    );
    if (!cheapest) continue;

    const lineTotal = cheapest.price * quantity;
    allocations.push({
      productId: product.id,
      productName: product.name,
      quantity,
      storeSlug: cheapest.storeSlug,
      storeName: cheapest.storeName,
      unitPrice: cheapest.price,
      lineTotal,
    });

    const storeObj = stores.find((s) => s.slug === cheapest.storeSlug);
    if (storeObj) {
      const current = storeGroupMap.get(storeObj.slug) ?? {
        store: storeObj,
        itemCount: 0,
        subtotal: 0,
      };
      current.itemCount += 1;
      current.subtotal += lineTotal;
      storeGroupMap.set(storeObj.slug, current);
    }
  }

  const splitBreakdowns = Array.from(storeGroupMap.values()).map((g) => {
    const deliveryFee =
      g.subtotal >= g.store.freeDeliveryThreshold ? 0 : g.store.deliveryFee;
    return {
      storeSlug: g.store.slug,
      storeName: g.store.name,
      itemCount: g.itemCount,
      subtotal: g.subtotal,
      deliveryFee,
    };
  });

