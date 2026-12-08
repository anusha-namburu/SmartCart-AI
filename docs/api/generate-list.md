# POST /api/generate-list
## Request Body: { prompt: string } validated by Zod
## AI Pipeline: Calls Gemini structured output with responseSchema and NLP fallback
## Response: Returns items, targetBudget, dietaryFilters, comparison, and recommendations