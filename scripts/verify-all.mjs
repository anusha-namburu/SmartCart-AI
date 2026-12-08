const base = process.env.BASE_URL ?? "http://localhost:3000";
for (const path of ["/api/health", "/api/products", "/api/baskets", "/api/preferences"]) { const r = await fetch(base + path); console.log(path, r.status); if (!r.ok) process.exit(1); }
console.log("All SmartCart AI GET endpoints verified!");