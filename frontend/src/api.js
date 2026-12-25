const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function fetchCompanies(filters, signal) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) =>
    [value].flat().forEach((v) => v !== "" && params.append(key, v))
  );
  const res = await fetch(`${BASE}/api/companies?${params}`, { signal });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).detail || "Search failed");
  return res.json();
}
