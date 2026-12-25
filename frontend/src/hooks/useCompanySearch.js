import { useEffect, useState } from "react";
import { fetchCompanies } from "../api.js";

export default function useCompanySearch(filters) {
  const [state, setState] = useState({ data: null, error: "", loading: true });

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true }));
    const timer = setTimeout(async () => {
      try {
        const data = await fetchCompanies(filters, controller.signal);
        setState({ data, error: "", loading: false });
      } catch (e) {
        if (e.name !== "AbortError") setState({ data: null, error: e.message, loading: false });
      }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [filters]);

  return state;
}
