import { prisma } from "@/lib/prisma";
import {
  BrandTier,
  CategoryName,
  DietaryFilter,
  ProductDTO,
  StoreDTO,
  StorePriceDTO,
} from "@/lib/types";
import { safeJsonParse } from "@/lib/utils";

export async function getFullCatalog(): Promise<{
  stores: StoreDTO[];
  products: ProductDTO[];
}> {
  const [storesRaw, productsRaw] = await Promise.all([
    prisma.store.findMany({
      orderBy: { deliveryTimeMins: "asc" },
    }),
    prisma.product.findMany({
      include: {
        prices: {
          include: {
            store: true,
          },
        },
      },
      orderBy: [{ category: "asc" }, { name: "asc" }],
    }),
  ]);

  const stores: StoreDTO[] = storesRaw.map((s) => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    tagline: s.tagline,
    deliveryFee: s.deliveryFee,
    freeDeliveryThreshold: s.freeDeliveryThreshold,
    deliveryTimeMins: s.deliveryTimeMins,
    accentColor: s.accentColor,
  }));

  const products: ProductDTO[] = productsRaw.map((p) => {
    const prices: StorePriceDTO[] = p.prices.map((sp) => ({
      id: sp.id,
      storeId: sp.storeId,
      storeSlug: sp.store.slug,
      storeName: sp.store.name,
      price: sp.price,
      mrp: sp.mrp,
      unitPricePer100: sp.unitPricePer100,
      inStock: sp.inStock,
    }));

    const inStockPrices = prices.filter((sp) => sp.inStock);
    const pool = inStockPrices.length > 0 ? inStockPrices : prices;
    const cheapest = pool.reduce(
      (min, curr) => (curr.price < min.price ? curr : min),
      pool[0]
    );
    const avgPrice =
      pool.length > 0
        ? Math.round(pool.reduce((sum, sp) => sum + sp.price, 0) / pool.length)
        : 0;

    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      brandTier: p.brandTier as BrandTier,
      category: p.category as CategoryName,
      packageSize: p.packageSize,
      packageValue: p.packageValue,
      packageUnit: p.packageUnit as "g" | "ml" | "pcs",
      dietaryTags: safeJsonParse<string[]>(p.dietaryTags, []),
      substitutionGroup: p.substitutionGroup,
      pairingGroup: p.pairingGroup,
      isHealthyChoice: p.isHealthyChoice,
      nutritionHighlight: p.nutritionHighlight,
      prices,
