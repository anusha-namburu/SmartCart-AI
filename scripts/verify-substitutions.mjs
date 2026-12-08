const base = process.env.BASE_URL ?? "http://localhost:3000";
const { products } = await (await fetch(base + "/api/products")).json(); const first = products[0];