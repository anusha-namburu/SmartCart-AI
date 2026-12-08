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
