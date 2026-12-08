import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getFullCatalog } from "@/lib/catalog";
import {
  compareStoresForCart,
  getRecommendationsForCart,
} from "@/lib/optimizer";
import { DietaryFilter } from "@/lib/types";

const CompareSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().min(1),
      quantity: z.number().int().min(1).max(50),
    })
  ),
  dietaryFilters: z.array(z.string()).default([]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CompareSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid store comparison payload" },
        { status: 400 }
      );
    }

    const { stores, products } = await getFullCatalog();
    const comparison = compareStoresForCart(
      parsed.data.items,
      stores,
      products
    );
    const recommendations = getRecommendationsForCart(
      parsed.data.items,
      products,
      parsed.data.dietaryFilters as DietaryFilter[]
    );

    return NextResponse.json({ comparison, recommendations });
  } catch (err) {
    console.error("POST /api/compare-stores error:", err);
    return NextResponse.json(
      { error: "Failed to compare stores" },
      { status: 500 }
    );
  }
}
