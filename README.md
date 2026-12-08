# SmartCart AI

**SmartCart AI** is an Intelligent Grocery Shopping Assistant, Multi-Store Price Comparison Engine, Budget Basket Optimizer, and Smart Substitution platform built with Next.js 15 (App Router), TypeScript, Tailwind CSS, Prisma + SQLite, and `@google/genai`.

## Features

- **Natural Language AI Shopping List Generator (`/api/generate-list`):** Parses prompts (budget, household size, meal intent, dietary tags) via `@google/genai` with structured JSON `responseSchema`, automatically falling back to a deterministic local NLP keyword parser (`src/lib/nlp-parser.ts`) when offline or unconfigured.
- **Deterministic Budget Basket Optimizer (`/api/optimize-cart`):** Swaps premium items for store-value brands or better unit-price bulk packs within the same `substitutionGroup` (respecting dietary constraints) until the basket fits the user's target budget, displaying total savings and itemized diffs.
- **Live Multi-Store Comparison Matrix (`/api/compare-stores`):** Compares baskets across *FreshMart Express*, *ValueBasket Superstore*, and *GreenLeaf Organic* (including delivery fees, free-delivery thresholds, Best Single-Store Total, Smart Split-Cart savings, and 1-click out-of-stock replacements).
- **Smart Substitutions & Pairings:** Drawer for swapping individual items into cheaper store brands, bulk value packs, or healthier/higher-protein alternatives, plus a personalized add-on shelf.
- **Persistent SQLite Baskets & Preferences (`/api/baskets`, `/api/preferences`):** Save, reload, and delete optimized baskets and persist theme/dietary settings.

## Quick Start

1. **Configure `.env`:**
   ```env
   DATABASE_URL="file:./dev.db"
   GEMINI_API_KEY="YOUR_ACTUAL_GEMINI_KEY"
   ```

2. **Install dependencies & initialize SQLite:**
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   ```

3. **Run in development or production:**
   ```bash
   npm run dev
   # or
   npm run build
   npm start
   ```

4. **Verify health check:**
   Visit `http://localhost:3000` and `http://localhost:3000/api/health`.
