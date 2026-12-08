import { GoogleGenAI, Type } from "@google/genai";
import { matchesDietaryFilters } from "@/lib/catalog";
import {
  GeneratedListResult,
  parsePromptWithLocalNLP,
} from "@/lib/nlp-parser";
import { DietaryFilter, ProductDTO } from "@/lib/types";

const ALLOWED_FILTERS: DietaryFilter[] = [
  "Vegetarian Only",
  "High Protein",
  "Organic Preferred",
  "Vegan",
  "Gluten-Free",
];

export function hasConfiguredGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return false;
  if (key === "YOUR_ACTUAL_GEMINI_KEY") return false;
  return key.length >= 10;
}

export async function generateListWithAI(
  prompt: string,
  catalog: ProductDTO[]
): Promise<GeneratedListResult> {
  if (!hasConfiguredGeminiKey()) {
    return parsePromptWithLocalNLP(
      prompt,
      catalog,
      "GEMINI_API_KEY is missing or set to placeholder."
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY!.trim() });

    const compactCatalog = catalog.map((p) => ({
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      tier: p.brandTier,
      cat: p.category,
      size: p.packageSize,
      price: p.bestPrice,
      tags: p.dietaryTags,
      group: p.substitutionGroup,
    }));

    const systemInstruction = `You are SmartCart AI, an intelligent Indian grocery shopping assistant.
Given a user's natural-language grocery request and our live SQLite product catalog, return a structured shopping list using ONLY exact product slugs from the catalog.
Rules:
1. Extract targetBudget in INR (default 2500 if unspecified).
2. Extract applicable dietaryFilters strictly from: ["Vegetarian Only", "High Protein", "Organic Preferred", "Vegan", "Gluten-Free"].
3. Select 6 to 11 complementary products that fulfill the user's request, respecting any dietary constraints.
4. Pick realistic quantities (1-3) for the household size / duration mentioned.
5. Do not invent slugs. Only return slugs present in the provided catalog.`;

    const callModel = (modelName: string) =>
      ai.models.generateContent({
        model: modelName,
        contents: `User Request: "${prompt}"\n\nAvailable Catalog JSON:\n${JSON.stringify(compactCatalog)}`,
        config: {
          systemInstruction,
          temperature: 0.25,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
