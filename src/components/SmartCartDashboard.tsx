"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AIPromptBar } from "@/components/AIPromptBar";
import { BudgetOptimizerBar } from "@/components/BudgetOptimizerBar";
import { CartItemList } from "@/components/CartItemList";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { CheckoutModal } from "@/components/CheckoutModal";
import { Header } from "@/components/Header";
import { RecommendationsShelf } from "@/components/RecommendationsShelf";
import { SavedBasketsDrawer } from "@/components/SavedBasketsDrawer";
import { StoreComparisonPanel } from "@/components/StoreComparisonPanel";
import { SubstitutionDrawer } from "@/components/SubstitutionDrawer";
import {
  CartItemInput,
  DietaryFilter,
  OptimizationResult,
  ProductDTO,
  SavedBasketDTO,
  StoreComparisonResponse,
  StoreDTO,
} from "@/lib/types";

interface SmartCartDashboardProps {
  initialStores: StoreDTO[];
  initialProducts: ProductDTO[];
  initialSavedBaskets: SavedBasketDTO[];
  initialComparison: StoreComparisonResponse;
  initialRecommendations: Array<{ product: ProductDTO; reason: string }>;
  initialStarterItems: Array<CartItemInput & { reason?: string }>;
  initialAiMode: "gemini" | "fallback";
  initialAiDetail: string;
  initialBudget: number;
  initialDietaryFilters: DietaryFilter[];
  initialTheme: "light" | "dark";
}

export function SmartCartDashboard({
  initialStores,
  initialProducts,
  initialSavedBaskets,
  initialComparison,
  initialRecommendations,
  initialStarterItems,
  initialAiMode,
  initialAiDetail,
  initialBudget,
  initialDietaryFilters,
  initialTheme,
}: SmartCartDashboardProps) {
  const [products] = useState<ProductDTO[]>(initialProducts);
  const [stores] = useState<StoreDTO[]>(initialStores);
  const [items, setItems] =
    useState<Array<CartItemInput & { reason?: string }>>(initialStarterItems);
  const [prompt, setPrompt] = useState(
    "Weekly vegetarian groceries for 2 under ₹2,500"
  );
  const [budget, setBudget] = useState<number>(initialBudget);
  const [dietaryFilters, setDietaryFilters] =
    useState<DietaryFilter[]>(initialDietaryFilters);
  const [aiMode, setAiMode] = useState<"gemini" | "fallback">(initialAiMode);
  const [aiDetail, setAiDetail] = useState<string>(initialAiDetail);
  const [aiSummary, setAiSummary] = useState<string | null>(null);

  const [comparison, setComparison] =
    useState<StoreComparisonResponse | null>(initialComparison);
  const [recommendations, setRecommendations] = useState(initialRecommendations);
  const [selectedStrategy, setSelectedStrategy] = useState<string>(
    initialComparison.bestSingleStoreSlug ?? stores[0]?.slug ?? "split-cart"
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [lastOptimization, setLastOptimization] =
    useState<OptimizationResult | null>(null);

  const [subDrawerProductId, setSubDrawerProductId] = useState<string | null>(
    null
  );
  const [savedBaskets, setSavedBaskets] =
    useState<SavedBasketDTO[]>(initialSavedBaskets);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(initialTheme);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const productsById = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const cartProductIds = useMemo(
    () => new Set(items.map((i) => i.productId)),
    [items]
  );

  const currentTotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const prod = productsById.get(item.productId);
      return sum + (prod ? prod.bestPrice * item.quantity : 0);
    }, 0);
  }, [items, productsById]);

  // Sync theme to document root & localStorage
  useEffect(() => {
    const savedLocal =
      typeof window !== "undefined"
        ? (localStorage.getItem("smartcart-theme") as "light" | "dark" | null)
        : null;
    if (savedLocal && savedLocal !== theme) {
      setTheme(savedLocal);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("smartcart-theme", theme);
  }, [theme]);

  // Verify live /api/health on mount so the Gemini status badge reflects real connectivity
  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((data) => {
        if (data?.ai?.status) {
          setAiMode(data.ai.status);
          setAiDetail(data.ai.detail ?? "");
        }
      })
      .catch(() => {
        // Keep SSR status if transient
      });
  }, []);

  const syncAbortRef = useRef<AbortController | null>(null);

  const refreshComparison = useCallback(
    async (
      nextItems: Array<CartItemInput & { reason?: string }>,
      nextFilters: DietaryFilter[]
    ) => {
      syncAbortRef.current?.abort();
      const controller = new AbortController();
      syncAbortRef.current = controller;

      try {
        const res = await fetch("/api/compare-stores", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            items: nextItems.map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
            })),
            dietaryFilters: nextFilters,
          }),
        });
        if (!res.ok) return;
        const data = await res.json();
        setComparison(data.comparison);
        setRecommendations(data.recommendations ?? []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error("Comparison sync error:", err);
        }
      }
    },
    []
  );

  const handleToggleTheme = async () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    try {
      await fetch("/api/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: nextTheme }),
      });
    } catch {
      // Non-blocking
    }
  };

  const handleGenerate = async (overridePrompt?: string) => {
    const activePrompt = (overridePrompt ?? prompt).trim();
    if (activePrompt.length < 2) return;

    setIsGenerating(true);
    setErrorBanner(null);
    setLastOptimization(null);

    try {
      const res = await fetch("/api/generate-list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: activePrompt }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate shopping list");
      }

      setItems(data.items ?? []);
      if (typeof data.targetBudget === "number") {
        setBudget(data.targetBudget);
      }
      if (Array.isArray(data.dietaryFilters)) {
        setDietaryFilters(data.dietaryFilters);
      }
      if (data.aiMode) {
        setAiMode(data.aiMode);
        if (data.fallbackReason) {
          setAiDetail(data.fallbackReason);
        }
      }
      setAiSummary(data.summary ?? null);
      if (data.comparison) {
        setComparison(data.comparison);
        if (data.comparison.bestSingleStoreSlug) {
          setSelectedStrategy(data.comparison.bestSingleStoreSlug);
        }
      }
      if (data.recommendations) {
        setRecommendations(data.recommendations);
      }
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : "Could not generate shopping list"
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOptimize = async () => {
    if (items.length === 0) return;
    setIsOptimizing(true);
    setErrorBanner(null);

    try {
      const res = await fetch("/api/optimize-cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
          budget,
          dietaryFilters,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to optimize basket");
      }

      const opt: OptimizationResult = data.optimization;
      setItems(
        opt.optimizedItems.map((oi) => ({
          productId: oi.productId,
          quantity: oi.quantity,
        }))
      );
      setLastOptimization(opt);
      if (data.comparison) {
        setComparison(data.comparison);
        if (data.comparison.bestSingleStoreSlug) {
          setSelectedStrategy(data.comparison.bestSingleStoreSlug);
        }
      }
      if (data.recommendations) {
        setRecommendations(data.recommendations);
      }
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : "Could not optimize basket"
      );
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleToggleDietaryFilter = async (filter: DietaryFilter) => {
    const exists = dietaryFilters.includes(filter);
    const next = exists
      ? dietaryFilters.filter((f) => f !== filter)
      : [...dietaryFilters, filter];
    setDietaryFilters(next);
    refreshComparison(items, next);

    try {
      await fetch("/api/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dietaryFilters: next }),
      });
    } catch {
      // Non-blocking
    }
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    const next = items
      .map((item) =>
        item.productId === productId
          ? { ...item, quantity: item.quantity + delta }
          : item
      )
      .filter((item) => item.quantity > 0);
    setItems(next);
    setLastOptimization(null);
    refreshComparison(next, dietaryFilters);
  };

  const handleRemoveItem = (productId: string) => {
    const next = items.filter((item) => item.productId !== productId);
    setItems(next);
    setLastOptimization(null);
    refreshComparison(next, dietaryFilters);
  };

  const handleAddProduct = (productId: string) => {
    const existing = items.find((i) => i.productId === productId);
    const next = existing
      ? items.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i
        )
      : [...items, { productId, quantity: 1 }];
    setItems(next);
    setLastOptimization(null);
    refreshComparison(next, dietaryFilters);
  };

  const handleSwapProduct = (fromProductId: string, toProductId: string) => {
    const existingFrom = items.find((i) => i.productId === fromProductId);
    if (!existingFrom) return;
    const existingTo = items.find((i) => i.productId === toProductId);

    let next: Array<CartItemInput & { reason?: string }>;
    if (existingTo) {
      next = items
        .filter((i) => i.productId !== fromProductId)
        .map((i) =>
          i.productId === toProductId
            ? { ...i, quantity: i.quantity + existingFrom.quantity }
            : i
        );
    } else {
      next = items.map((i) =>
        i.productId === fromProductId
          ? { productId: toProductId, quantity: i.quantity }
          : i
      );
    }

    setItems(next);
    setLastOptimization(null);
    refreshComparison(next, dietaryFilters);
  };

  const handleClearCart = () => {
    setItems([]);
    setLastOptimization(null);
    refreshComparison([], dietaryFilters);
  };

  const handleSaveBasket = async (name: string) => {
    const totalSaved = lastOptimization?.totalSaved ?? 0;
    const res = await fetch("/api/baskets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        prompt,
        budget,
        totalCost: currentTotal,
        totalSaved,
        selectedStoreSlug: selectedStrategy,
        dietaryFilters,
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.basket) {
        setSavedBaskets((prev) => [data.basket, ...prev]);
      }
    }
  };

  const handleLoadBasket = (basket: SavedBasketDTO) => {
    setItems(basket.items);
    setBudget(basket.budget);
    if (basket.prompt) setPrompt(basket.prompt);
    setDietaryFilters(basket.dietaryFilters);
    setSelectedStrategy(basket.selectedStoreSlug);
    setLastOptimization(null);
    setAiSummary(`Loaded saved basket "${basket.name}"`);
    refreshComparison(basket.items, basket.dietaryFilters);
  };

  const handleDeleteBasket = async (id: string) => {
    const res = await fetch(`/api/baskets/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSavedBaskets((prev) => prev.filter((b) => b.id !== id));
    }
  };

  const subDrawerProduct = subDrawerProductId
    ? productsById.get(subDrawerProductId) ?? null
    : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#090d16] dark:text-slate-100">
      <Header
        aiMode={aiMode}
        aiDetail={aiDetail}
        savedCount={savedBaskets.length}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenSaved={() => setSavedDrawerOpen(true)}
      />

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6 sm:py-6">
        {errorBanner && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200">
            {errorBanner}
          </div>
        )}

        <AIPromptBar
          prompt={prompt}
          onPromptChange={setPrompt}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          aiSummary={aiSummary}
          dietaryFilters={dietaryFilters}
          onToggleDietaryFilter={handleToggleDietaryFilter}
        />

        <BudgetOptimizerBar
          budget={budget}
          onBudgetChange={setBudget}
          currentTotal={currentTotal}
          itemCount={items.length}
          onOptimize={handleOptimize}
          isOptimizing={isOptimizing}
          lastOptimization={lastOptimization}
          onDismissOptimization={() => setLastOptimization(null)}
        />

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <CartItemList
              items={items}
              productsById={productsById}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onOpenSubstitutions={(pid) => setSubDrawerProductId(pid)}
              onClearCart={handleClearCart}
            />

            <RecommendationsShelf
              recommendations={recommendations}
              onAddProduct={handleAddProduct}
            />

            <CatalogBrowser
              products={products}
              dietaryFilters={dietaryFilters}
              cartProductIds={cartProductIds}
              onAddProduct={handleAddProduct}
            />
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-20">
              <StoreComparisonPanel
                comparison={comparison}
                selectedStrategy={selectedStrategy}
                onSelectStrategy={setSelectedStrategy}
                onReplaceMissingItem={handleSwapProduct}
                onOpenCheckout={() => setCheckoutOpen(true)}
                onOpenSaveModal={() => setSavedDrawerOpen(true)}
                hasItems={items.length > 0}
              />
            </div>
          </div>
        </div>
      </main>

      <SubstitutionDrawer
        product={subDrawerProduct}
        dietaryFilters={dietaryFilters}
        onClose={() => setSubDrawerProductId(null)}
        onApplySwap={handleSwapProduct}
      />

      <SavedBasketsDrawer
        open={savedDrawerOpen}
        baskets={savedBaskets}
        onClose={() => setSavedDrawerOpen(false)}
        onSaveCurrent={handleSaveBasket}
        onLoadBasket={handleLoadBasket}
        onDeleteBasket={handleDeleteBasket}
        canSaveCurrent={items.length > 0}
        currentTotal={currentTotal}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        comparison={comparison}
        selectedStrategy={selectedStrategy}
        optimizationSavings={lastOptimization?.totalSaved ?? 0}
      />
    </div>
  );
}
