import { useState } from "react";
import FilterChips from "./components/FilterChips.jsx";
import Navbar from "./components/Navbar.jsx";
import Results from "./components/Results.jsx";
import SearchBar from "./components/SearchBar.jsx";
import Sidebar from "./components/Sidebar.jsx";
import SortSelect from "./components/SortSelect.jsx";
import useCompanySearch from "./hooks/useCompanySearch.js";

const EMPTY = {
  name: "", company_number: "", state: "", status: [],
  min_capital: 0, max_capital: 1e8, incorporated_from: "", incorporated_to: "",
  sort_by: "relevance", order: "asc", page: 1,
};

export default function App() {
  const [filters, setFilters] = useState(EMPTY);
  const search = useCompanySearch(filters);
  const update = (change) => setFilters((f) => ({ ...f, page: 1, ...change }));

  return (
    <div id="home" className="min-h-screen pt-3">
      <Navbar />
      <SearchBar filters={filters} update={update} />
      <div className="mx-auto grid max-w-6xl gap-6 p-4 md:grid-cols-[16rem_1fr]">
        <Sidebar filters={filters} update={update} onReset={() => setFilters(EMPTY)} />
        <main>
          <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
            <FilterChips filters={filters} update={update} />
            <SortSelect filters={filters} update={update} />
          </div>
          <Results {...search} page={filters.page} onPage={(page) => update({ page })} />
        </main>
      </div>
    </div>
  );
}
