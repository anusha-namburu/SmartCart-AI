export type BrandTier = "Store Value" | "Popular Brand" | "Premium / Organic";

export type CategoryName =
  | "Fresh Produce"
  | "Dairy & Eggs"
  | "Grains & Staples"
  | "Proteins & Meat"
  | "Pantry & Oils"
  | "Snacks & Beverages";

export type DietaryFilter =
  | "Vegetarian Only"
  | "High Protein"
  | "Organic Preferred"
  | "Vegan"
  | "Gluten-Free";

export interface StoreDTO {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  deliveryTimeMins: number;
  accentColor: string;
}

export interface StorePriceDTO {
  id: string;
  storeId: string;
  storeSlug: string;
  storeName: string;
  price: number;
  mrp: number;
  unitPricePer100: number;
  inStock: boolean;
}

export interface ProductDTO {
  id: string;
  slug: string;
  name: string;
  brand: string;
  brandTier: BrandTier;
  category: CategoryName;
  packageSize: string;
  packageValue: number;
  packageUnit: "g" | "ml" | "pcs";
  dietaryTags: string[];
  substitutionGroup: string;
  pairingGroup: string;
  isHealthyChoice: boolean;
  nutritionHighlight: string | null;
  prices: StorePriceDTO[];
  bestPrice: number;
  bestStoreSlug: string;
  avgPrice: number;
}

export interface CartItemInput {
  productId: string;
  quantity: number;
}

export interface CartSwapDiff {
  fromProductId: string;
  fromName: string;
  fromBrand: string;
  fromBrandTier: string;
  fromPrice: number;
  toProductId: string;
  toName: string;
  toBrand: string;
  toBrandTier: string;
  toPrice: number;
  quantity: number;
  savedAmount: number;
  reason: string;
}

export interface OptimizationResult {
  optimizedItems: CartItemInput[];
  swaps: CartSwapDiff[];
  trimmedItems: Array<{
    productId: string;
    name: string;
    oldQty: number;
    newQty: number;
    savedAmount: number;
    reason: string;
  }>;
  originalTotal: number;
  optimizedTotal: number;
  totalSaved: number;
  withinBudget: boolean;
  budget: number;
  notes: string[];
}

export interface StoreMissingItemAlert {
  productId: string;
  productName: string;
  quantity: number;
  replacement: {
    productId: string;
    name: string;
    brand: string;
    brandTier: string;
    packageSize: string;
    price: number;
    priceDiff: number;
  } | null;
}

export interface StoreComparisonCard {
  store: StoreDTO;
  itemsSubtotal: number;
  deliveryFee: number;
  freeDeliveryRemaining: number;
  totalWithDelivery: number;
  mrpTotal: number;
  totalSavingsVsMrp: number;
  availableCount: number;
  totalRequestedCount: number;
  missingItems: StoreMissingItemAlert[];
  isBestSingleStore: boolean;
  isCompleteBasket: boolean;
}

export interface SplitCartAllocation {
  productId: string;
  productName: string;
  quantity: number;
  storeSlug: string;
  storeName: string;
  unitPrice: number;
  lineTotal: number;
}

export interface StoreComparisonResponse {
  stores: StoreComparisonCard[];
  bestSingleStoreSlug: string | null;
  bestSingleStoreTotal: number;
  splitCart: {
    itemsSubtotal: number;
    deliveryFees: number;
    total: number;
    extraSavingsVsBestSingle: number;
    allocations: SplitCartAllocation[];
    storeBreakdowns: Array<{
      storeSlug: string;
      storeName: string;
      itemCount: number;
      subtotal: number;
      deliveryFee: number;
    }>;
  };
}

export interface SubstitutionOption {
  product: ProductDTO;
  badge: "Cheaper Store Brand" | "Bulk Value Pack" | "Healthier Option" | "Smart Alternative";
  priceDiff: number;
  unitPriceDiffPercent: number;
  reason: string;
}

export interface SavedBasketDTO {
  id: string;
  name: string;
  prompt: string | null;
  budget: number;
  totalCost: number;
  totalSaved: number;
  selectedStoreSlug: string;
  dietaryFilters: DietaryFilter[];
  items: CartItemInput[];
  createdAt: string;
}
