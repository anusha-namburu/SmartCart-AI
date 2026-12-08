import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getFullCatalog } from "@/lib/catalog";
import {
  compareStoresForCart,
  getRecommendationsForCart,
  optimizeCartForBudget,
} from "@/lib/optimizer";
import { DietaryFilter } from "@/lib/types";

const OptimizeSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().min(1),
      quantity: z.number().int().min(1).max(50),
    })
  ),
  budget: z.number().min(50).max(100000),
  dietaryFilters: z.array(z.string()).default([]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = OptimizeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid optimization payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { stores, products } = await getFullCatalog();
    const filters = parsed.data.dietaryFilters as DietaryFilter[];

    const optimization = optimizeCartForBudget(
      parsed.data.items,
      products,
      parsed.data.budget,
      filters
    );

    const comparison = compareStoresForCart(
      optimization.optimizedItems,
      stores,
      products
    );
    const recommendations = getRecommendationsForCart(
      optimization.optimizedItems,
      products,
      filters
    );

    return NextResponse.json({
      optimization,
      comparison,
      recommendations,
    });
  } catch (err) {
    console.error("POST /api/optimize-cart error:", err);
    return NextResponse.json(
      { error: "Failed to optimize cart" },
      { status: 500 }
    );
  }
}
