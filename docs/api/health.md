# GET /api/health
## Purpose: Verify .env loading, SQLite database connection, and Gemini status
## Response: Returns ok, env flags, database counts, and ai status
## Fallback: Reports Smart Offline Parser if key is missing or unreachable