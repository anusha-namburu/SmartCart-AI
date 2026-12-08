const base = process.env.BASE_URL ?? "http://localhost:3000";
const res = await fetch(base + "/api/baskets"); const data = await res.json();