import { useEffect, useState } from "react";
import { fetchCompanies } from "./api.js";
import CompanyCard from "./components/CompanyCard.jsx";
import Filters from "./components/Filters.jsx";
import { formatCapital } from "./utils.js";

const EMPTY = {
  name: "", company_number: "", state: "", status: [],
  min_capital: 0, max_capital: 1e8, sort_by: "relevance", order: "asc", page: 1,
};

export default function App() {
  const [filters, setFilters] = useState(EMPTY);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const update = (change) => setFilters((f) => ({ ...f, page: 1, ...change }));

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        setData(await fetchCompanies(filters, controller.signal));
        setError("");
      } catch (e) {
        if (e.name === "AbortError") return;
        setError(e.message);
      }
      setLoading(false);
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [filters]);

  const chips = [
    filters.name && [`Name: ${filters.name}`, { name: "" }],
    filters.company_number && [`Number: ${filters.company_number}`, { company_number: "" }],
    filters.state && [filters.state, { state: "" }],
    ...filters.status.map((s) => [s, { status: filters.status.filter((x) => x !== s) }]),
    filters.min_capital > 0 && [`From ${formatCapital(filters.min_capital)}`, { min_capital: 0 }],
    filters.max_capital < 1e8 && [`Up to ${formatCapital(filters.max_capital)}`, { max_capital: 1e8 }],
  ].filter(Boolean);

  return (
    <main className="mx-auto max-w-5xl p-4">
      <h1 className="mb-4 text-3xl font-bold">Find a company</h1>
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <input className="field" aria-label="Company name" placeholder="Current or previous name"
          maxLength={200} value={filters.name} onChange={(e) => update({ name: e.target.value })} />
        <input className="field" aria-label="Company number" placeholder="U63241UP2023PTC100000"
          maxLength={21} value={filters.company_number}
          onChange={(e) => update({ company_number: e.target.value })} />
      </div>
      <div className="grid gap-6 md:grid-cols-[14rem_1fr]">
        <Filters filters={filters} update={update} />
        <section>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {chips.map(([label, change]) => (
              <button key={label} className="rounded-full bg-slate-200 px-3 py-1 text-sm"
                onClick={() => update(change)} aria-label={`Remove ${label}`}>{label} ×</button>
            ))}
            {chips.length > 0 && (
              <button className="text-sm underline" onClick={() => setFilters(EMPTY)}>Reset filters</button>
            )}
            <select className="ml-auto rounded border p-1" aria-label="Sort"
              value={`${filters.sort_by}:${filters.order}`}
              onChange={(e) => {
                const [sort_by, order] = e.target.value.split(":");
                update({ sort_by, order });
              }}>
              <option value="relevance:asc">Best match</option>
              <option value="name:asc">Name A to Z</option>
              <option value="name:desc">Name Z to A</option>
              <option value="capital:asc">Capital, low to high</option>
              <option value="capital:desc">Capital, high to low</option>
            </select>
          </div>
          {loading && <p role="status">Searching. The first search can take a minute.</p>}
          {error && <p role="alert" className="text-red-700">{error}. Try again shortly.</p>}
          {!loading && !error && data && (data.total === 0 ? (
            <p>No companies matched. Check the spelling, try fewer words or the previous name,
              search by company number, or remove some filters.</p>
          ) : (
            <>
              <p className="mb-2">{data.total} companies</p>
              <ul>{data.results.map((c) => <CompanyCard key={c.company_number} company={c} />)}</ul>
              <div className="mt-4 flex items-center gap-3">
                <button className="field !w-auto disabled:opacity-40" disabled={filters.page <= 1}
                  onClick={() => update({ page: filters.page - 1 })}>Previous</button>
                <span>Page {data.page} of {data.total_pages}</span>
                <button className="field !w-auto disabled:opacity-40" disabled={filters.page >= data.total_pages}
                  onClick={() => update({ page: filters.page + 1 })}>Next</button>
              </div>
            </>
          ))}
        </section>
      </div>
    </main>
  );
}
