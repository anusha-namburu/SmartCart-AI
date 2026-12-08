import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { DietaryFilter } from "@/lib/types";
import { safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

const UpdatePrefSchema = z.object({
  defaultBudget: z.number().min(200).max(50000).optional(),
  dietaryFilters: z.array(z.string()).optional(),
  preferredStoreSlug: z.string().optional(),
  theme: z.enum(["light", "dark"]).optional(),
});

export async function GET() {
  try {
    const pref = await prisma.userPreference.upsert({
      where: { key: "default" },
      update: {},
      create: {
        key: "default",
        defaultBudget: 2500,
        dietaryFiltersJson: "[]",
        preferredStoreSlug: "valuebasket-superstore",
        theme: "light",
      },
    });
    return NextResponse.json({
      preference: {
        defaultBudget: pref.defaultBudget,
        dietaryFilters: safeJsonParse<DietaryFilter[]>(
          pref.dietaryFiltersJson,
          []
        ),
        preferredStoreSlug: pref.preferredStoreSlug,
        theme: pref.theme,
      },
    });
  } catch (err) {
    console.error("GET /api/preferences error:", err);
    return NextResponse.json(
      { error: "Failed to load preferences" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
