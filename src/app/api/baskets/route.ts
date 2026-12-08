import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CartItemInput, DietaryFilter, SavedBasketDTO } from "@/lib/types";
import { safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

const CreateBasketSchema = z.object({
  name: z.string().min(1).max(120),
  prompt: z.string().nullable().optional(),
  budget: z.number().min(0),
  totalCost: z.number().min(0),
  totalSaved: z.number().min(0),
  selectedStoreSlug: z.string().default("best-single"),
  dietaryFilters: z.array(z.string()).default([]),
  items: z.array(
    z.object({
      productId: z.string().min(1),
      quantity: z.number().int().min(1).max(50),
    })
  ),
});

function toDTO(row: {
  id: string;
  name: string;
  prompt: string | null;
  budget: number;
  totalCost: number;
  totalSaved: number;
  selectedStoreSlug: string;
  dietaryFiltersJson: string;
  itemsJson: string;
  createdAt: Date;
}): SavedBasketDTO {
  return {
    id: row.id,
    name: row.name,
    prompt: row.prompt,
    budget: row.budget,
    totalCost: row.totalCost,
    totalSaved: row.totalSaved,
    selectedStoreSlug: row.selectedStoreSlug,
    dietaryFilters: safeJsonParse<DietaryFilter[]>(row.dietaryFiltersJson, []),
    items: safeJsonParse<CartItemInput[]>(row.itemsJson, []),
    createdAt: row.createdAt.toISOString(),
  };
}

export async function GET() {
  try {
    const rows = await prisma.savedBasket.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({
      baskets: rows.map(toDTO),
    });
  } catch (err) {
    console.error("GET /api/baskets error:", err);
    return NextResponse.json(
      { error: "Failed to load saved baskets" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CreateBasketSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid saved basket payload" },
        { status: 400 }
      );
    }

    const created = await prisma.savedBasket.create({
      data: {
        name: parsed.data.name.trim(),
        prompt: parsed.data.prompt ?? null,
        budget: parsed.data.budget,
        totalCost: parsed.data.totalCost,
        totalSaved: parsed.data.totalSaved,
        selectedStoreSlug: parsed.data.selectedStoreSlug,
        dietaryFiltersJson: JSON.stringify(parsed.data.dietaryFilters),
        itemsJson: JSON.stringify(parsed.data.items),
      },
    });

    return NextResponse.json({ basket: toDTO(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/baskets error:", err);
    return NextResponse.json(
      { error: "Failed to save basket" },
      { status: 500 }
    );
  }
}
