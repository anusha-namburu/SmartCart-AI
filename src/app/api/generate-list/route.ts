import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getFullCatalog } from "@/lib/catalog";
import { generateListWithAI } from "@/lib/gemini";
import {
  compareStoresForCart,
  getRecommendationsForCart,
} from "@/lib/optimizer";

const GenerateSchema = z.object({
  prompt: z.string().min(2).max(500),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = GenerateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid grocery prompt (at least 2 characters)." },
        { status: 400 }
      );
    }

    const { stores, products } = await getFullCatalog();
    const generated = await generateListWithAI(parsed.data.prompt, products);

    const cartInputs = generated.items.map((i) => ({
      productId: i.productId,
      quantity: i.quantity,
    }));

    const comparison = compareStoresForCart(cartInputs, stores, products);
    const recommendations = getRecommendationsForCart(
      cartInputs,
      products,
      generated.dietaryFilters
    );

    return NextResponse.json({
      ...generated,
      comparison,
      recommendations,
    });
  } catch (err) {
    console.error("POST /api/generate-list error:", err);
    return NextResponse.json(
      { error: "Failed to generate shopping list" },
      { status: 500 }
    );
  }
}
