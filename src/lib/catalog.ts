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
