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
    }

    const hardFilters = dietaryFilters.filter((f) => f !== "Organic Preferred");
    const filtered = products.filter((p) => {
      if (category && category !== "All" && p.category !== category) return false;
      if (hardFilters.length > 0 && !matchesDietaryFilters(p, hardFilters)) {
        return false;
      }
      if (search) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.packageSize}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    return NextResponse.json({
      stores,
      products: filtered,
      totalCount: products.length,
    });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json(
      { error: "Failed to load product catalog" },
      { status: 500 }
    );
  }
}
