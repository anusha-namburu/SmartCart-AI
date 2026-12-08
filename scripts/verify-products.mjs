const base = process.env.BASE_URL ?? "http://localhost:3000";
const res = await fetch(base + "/api/products"); const data = await res.json();
console.log("Stores:", data.stores?.length, "Products:", data.products?.length); if ((data.products?.length ?? 0) < 45) process.exit(1);