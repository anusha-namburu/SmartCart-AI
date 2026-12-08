const base = process.env.BASE_URL ?? "http://localhost:3000";
const { products } = await (await fetch(base + "/api/products")).json(); const first = products[0];
const sub = await (await fetch(base + "/api/products?substituteFor=" + first.id)).json(); console.log("Substitutions for", first.name, ":", sub.substitutions?.length);