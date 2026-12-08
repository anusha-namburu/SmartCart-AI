const base = process.env.BASE_URL ?? "http://localhost:3000";
const res = await fetch(base + "/api/preferences"); const data = await res.json();