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
      bestPrice: cheapest ? cheapest.price : 0,
      bestStoreSlug: cheapest ? cheapest.storeSlug : "",
      avgPrice,
    };
  });

  return { stores, products };
}

export function matchesDietaryFilters(
  product: ProductDTO,
  filters: DietaryFilter[]
): boolean {
  for (const f of filters) {
    if (f === "Vegetarian Only" && !product.dietaryTags.includes("Vegetarian")) {
      return false;
    }
    if (f === "Vegan" && !product.dietaryTags.includes("Vegan")) {
      return false;
    }
    if (f === "High Protein" && !product.dietaryTags.includes("High-Protein")) {
      return false;
    }
    if (f === "Gluten-Free" && !product.dietaryTags.includes("Gluten-Free")) {
      return false;
    }
  }
  return true;
}

export function getBestUnitPrice(product: ProductDTO): number {
  const inStock = product.prices.filter((p) => p.inStock);
  const pool = inStock.length > 0 ? inStock : product.prices;
  if (pool.length === 0) return 0;
  return Math.min(...pool.map((p) => p.unitPricePer100));
}
