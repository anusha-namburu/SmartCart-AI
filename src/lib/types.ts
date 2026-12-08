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
