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
