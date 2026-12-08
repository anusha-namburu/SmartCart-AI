const base = process.env.BASE_URL ?? "http://localhost:3000";
const res = await fetch(base + "/api/products?dietary=Vegetarian%20Only,High%20Protein"); const data = await res.json();