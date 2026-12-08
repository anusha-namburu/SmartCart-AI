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

