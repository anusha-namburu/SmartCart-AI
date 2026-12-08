# Local & Production Deployment
## Environment Setup: copy .env.example to .env and set DATABASE_URL and GEMINI_API_KEY
## Database Initialization: run npx prisma generate, npx prisma db push, and npx prisma db seed
## Production Build: run npm run build and npm start, then verify GET /api/health