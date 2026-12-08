const base = process.env.BASE_URL ?? "http://localhost:3000";
const res = await fetch(base + "/api/products"); const data = await res.json();