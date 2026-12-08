const base = process.env.BASE_URL ?? "http://localhost:3000";
const res = await fetch(base + "/api/health"); const data = await res.json();
console.log(JSON.stringify(data, null, 2)); if (!data.ok || !data.database?.connected) process.exit(1);