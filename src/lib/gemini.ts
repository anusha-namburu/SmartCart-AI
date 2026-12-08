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
            properties: {
              targetBudget: {
                type: Type.NUMBER,
                description: "Target budget in INR extracted from the prompt",
              },
              dietaryFilters: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Applicable dietary filter flags",
              },
              summary: {
                type: Type.STRING,
                description: "Concise 1-sentence summary of the generated basket",
              },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    slug: {
                      type: Type.STRING,
                      description: "Exact product slug from catalog",
                    },
                    quantity: {
                      type: Type.INTEGER,
                      description: "Quantity to add (1-4)",
                    },
                    reason: {
                      type: Type.STRING,
                      description: "Short reason why this item fits the request",
                    },
                  },
                  required: ["slug", "quantity", "reason"],
                },
              },
            },
            required: ["targetBudget", "dietaryFilters", "summary", "items"],
          },
        },
      });

    const generateWithModelFallback = async () => {
      const candidateModels = [
        "gemini-2.5-flash",
        "gemini-3.5-flash-lite",
        "gemini-2.5-flash-lite",
      ];
      let lastErr: unknown = null;
      for (const modelName of candidateModels) {
        try {
          return await callModel(modelName);
        } catch (e) {
          lastErr = e;
          const msg = e instanceof Error ? e.message : String(e);
          if (msg.includes("404") || msg.includes("NOT_FOUND")) {
            continue;
          }
          throw e;
        }
      }
      throw lastErr;
    };

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Gemini request timed out")), 15000)
    );

    const response = await Promise.race([
      generateWithModelFallback(),
      timeoutPromise,
    ]);
    const rawText = response.text;
    if (!rawText) {
      throw new Error("Empty response from Gemini");
    }

    const parsed = JSON.parse(rawText) as {
      targetBudget?: number;
      dietaryFilters?: string[];
      summary?: string;
      items?: Array<{ slug: string; quantity: number; reason: string }>;
    };

    const bySlug = new Map(catalog.map((p) => [p.slug, p]));
    const dietaryFilters = (parsed.dietaryFilters ?? []).filter((f): f is DietaryFilter =>
      ALLOWED_FILTERS.includes(f as DietaryFilter)
    );
    const hardFilters = dietaryFilters.filter((f) => f !== "Organic Preferred");

    const validItems: GeneratedListResult["items"] = [];
    const seenIds = new Set<string>();

    for (const entry of parsed.items ?? []) {
      const prod = bySlug.get(entry.slug);
      if (!prod || seenIds.has(prod.id)) continue;
      if (!matchesDietaryFilters(prod, hardFilters)) continue;
      seenIds.add(prod.id);
      validItems.push({
        productId: prod.id,
        quantity: Math.max(1, Math.min(6, Math.round(entry.quantity || 1))),
        reason: entry.reason || "Recommended by Gemini AI",
      });
    }

    if (validItems.length === 0) {
      throw new Error("Gemini returned zero valid catalog items");
    }

    const targetBudget =
      typeof parsed.targetBudget === "number" &&
      parsed.targetBudget >= 200 &&
      parsed.targetBudget <= 50000
        ? Math.round(parsed.targetBudget)
        : 2500;

    return {
      items: validItems,
      targetBudget,
      dietaryFilters,
      summary:
        parsed.summary ||
        `Gemini curated ${validItems.length} items for your request.`,
      aiMode: "gemini",
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gemini API error";
    console.warn("[SmartCart AI] Falling back to local NLP parser:", message);
    return parsePromptWithLocalNLP(prompt, catalog, message);
  }
}
