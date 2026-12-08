import { NextRequest, NextResponse } from "next/server";
import { getFullCatalog, matchesDietaryFilters } from "@/lib/catalog";
import { getSubstitutionsForProduct } from "@/lib/optimizer";
import { DietaryFilter } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { stores, products } = await getFullCatalog();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search")?.trim().toLowerCase();
    const dietaryRaw = searchParams.get("dietary");
    const substituteFor = searchParams.get("substituteFor");

    const dietaryFilters = dietaryRaw
      ? (dietaryRaw.split(",").filter(Boolean) as DietaryFilter[])
      : [];

    if (substituteFor) {
      const substitutions = getSubstitutionsForProduct(
        substituteFor,
        products,
        dietaryFilters
      );
      return NextResponse.json({ substitutions });
