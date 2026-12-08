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
