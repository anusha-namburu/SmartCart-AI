const base = process.env.BASE_URL ?? "http://localhost:3000";
const res = await fetch(base + "/api/preferences"); const data = await res.json();
console.log("Preferences:", data.preference); if (!res.ok) process.exit(1);