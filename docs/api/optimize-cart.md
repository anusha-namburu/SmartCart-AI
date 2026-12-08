# POST /api/optimize-cart
## Request Body: { items, budget, dietaryFilters }
## Algorithm: Enforces dietary filters, swaps brands/packs, trims discretionary extras
## Response: Returns optimizedItems, swaps diff, totalSaved, and updated comparison