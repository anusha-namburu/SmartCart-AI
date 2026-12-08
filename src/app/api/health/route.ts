import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { hasConfiguredGeminiKey } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const envStatus = {
    databaseUrlLoaded: Boolean(process.env.DATABASE_URL),
    geminiKeyConfigured: hasConfiguredGeminiKey(),
  };

  let dbConnected = false;
  let storeCount = 0;
  let productCount = 0;
  let savedBasketCount = 0;
  let dbError: string | null = null;

  try {
    await prisma.$queryRaw`SELECT 1`;
    [storeCount, productCount, savedBasketCount] = await Promise.all([
      prisma.store.count(),
      prisma.product.count(),
      prisma.savedBasket.count(),
    ]);
    dbConnected = true;
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Database connection failed";
  }

  let geminiStatus: "live" | "fallback" = "fallback";
  let geminiDetail = envStatus.geminiKeyConfigured
    ? "Key configured"
    : "GEMINI_API_KEY not configured; using Smart Offline Parser";

  if (envStatus.geminiKeyConfigured) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY!.trim() });
      const probe = ai.models.get({ model: "gemini-2.5-flash" });
      const timeout = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Gemini health check timeout")), 4500)
      );
      await Promise.race([probe, timeout]);
      geminiStatus = "live";
      geminiDetail = "Connected to gemini-2.5-flash";
    } catch (err) {
      geminiStatus = "fallback";
      geminiDetail =
        err instanceof Error
          ? `Gemini unreachable (${err.message}); Smart Offline Parser active`
          : "Gemini unreachable; Smart Offline Parser active";
    }
  }

  return NextResponse.json({
    ok: dbConnected,
    timestamp: new Date().toISOString(),
    env: envStatus,
    database: {
      connected: dbConnected,
      stores: storeCount,
      products: productCount,
      savedBaskets: savedBasketCount,
      error: dbError,
    },
    ai: {
      status: geminiStatus,
      model: "gemini-2.5-flash",
      detail: geminiDetail,
    },
  });
}
