import { SmartCartDashboard } from "@/components/SmartCartDashboard";
import { getFullCatalog } from "@/lib/catalog";
import { hasConfiguredGeminiKey } from "@/lib/gemini";
import {
  compareStoresForCart,
  getRecommendationsForCart,
} from "@/lib/optimizer";
import { prisma } from "@/lib/prisma";
import { CartItemInput, DietaryFilter, SavedBasketDTO } from "@/lib/types";
import { safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STARTER_SLUGS = [
  { slug: "amul-taaza-milk-1l", quantity: 2, reason: "Daily milk staple" },
  { slug: "amul-malai-paneer-200g", quantity: 2, reason: "Vegetarian protein" },
  { slug: "barilla-artisanal-penne-500g", quantity: 1, reason: "Quick dinner pasta" },
  { slug: "borges-evoo-500ml", quantity: 1, reason: "Healthy cooking oil" },
  { slug: "quaker-rolled-oats-1kg", quantity: 1, reason: "Breakfast fiber" },
  { slug: "farm-hybrid-tomatoes-1kg", quantity: 1, reason: "Fresh daily produce" },
  { slug: "tatasampann-toor-dal-1kg", quantity: 1, reason: "Pantry protein staple" },
];

export default async function HomePage() {
  const [{ stores, products }, basketsRaw, pref] = await Promise.all([
    getFullCatalog(),
    prisma.savedBasket.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.userPreference.findUnique({ where: { key: "default" } }),
  ]);

  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const starterItems = STARTER_SLUGS.map((entry) => {
    const prod = bySlug.get(entry.slug);
    return prod
      ? { productId: prod.id, quantity: entry.quantity, reason: entry.reason }
      : null;
  }).filter((x): x is { productId: string; quantity: number; reason: string } =>
    Boolean(x)
  );

  const initialBudget = pref?.defaultBudget ?? 2500;
  const initialDietaryFilters = safeJsonParse<DietaryFilter[]>(
    pref?.dietaryFiltersJson,
    []
  );
  const initialTheme = pref?.theme === "dark" ? "dark" : "light";

  const initialComparison = compareStoresForCart(
    starterItems.map((i) => ({ productId: i.productId, quantity: i.quantity })),
    stores,
    products
  );
  const initialRecommendations = getRecommendationsForCart(
    starterItems.map((i) => ({ productId: i.productId, quantity: i.quantity })),
    products,
    initialDietaryFilters
  );

  const savedBaskets: SavedBasketDTO[] = basketsRaw.map((b) => ({
    id: b.id,
    name: b.name,
    prompt: b.prompt,
    budget: b.budget,
    totalCost: b.totalCost,
    totalSaved: b.totalSaved,
    selectedStoreSlug: b.selectedStoreSlug,
    dietaryFilters: safeJsonParse<DietaryFilter[]>(b.dietaryFiltersJson, []),
    items: safeJsonParse<CartItemInput[]>(b.itemsJson, []),
    createdAt: b.createdAt.toISOString(),
  }));

  const geminiConfigured = hasConfiguredGeminiKey();

  return (
    <SmartCartDashboard
      initialStores={stores}
      initialProducts={products}
      initialSavedBaskets={savedBaskets}
      initialComparison={initialComparison}
      initialRecommendations={initialRecommendations}
      initialStarterItems={starterItems}
      initialAiMode={geminiConfigured ? "gemini" : "fallback"}
      initialAiDetail={
        geminiConfigured
          ? "Configured for gemini-2.5-flash"
          : "Smart Offline Parser active"
      }
      initialBudget={initialBudget}
      initialDietaryFilters={initialDietaryFilters}
      initialTheme={initialTheme}
    />
  );
}
