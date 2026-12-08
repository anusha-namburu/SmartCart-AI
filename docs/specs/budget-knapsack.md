# Spec: Budget Knapsack & Greedy Swapper
## Objective: Fit basket strictly under targetBudget while preserving essential nutrition
## Scoring: Ranks swaps by savings * (1 + unitPriceImprovement) / organicPenalty
## Trimming: Uses categoryPriority / unitCost density when all swaps are exhausted