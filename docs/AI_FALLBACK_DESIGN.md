# Gemini AI & Offline NLP Fallback
## Live Gemini Mode uses @google/genai with structured JSON responseSchema
## Model Resilience tries gemini-2.5-flash then steps cleanly to lite flash models on 404
## Deterministic NLP Fallback parses INR budgets, dietary tags, and keyword mappings locally