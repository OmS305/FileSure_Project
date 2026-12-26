import { useState } from "react";
import { STATUSES } from "../utils.js";
import CapitalSlider from "./CapitalSlider.jsx";
import CheckboxGroup from "./CheckboxGroup.jsx";
import StateSelect from "./StateSelect.jsx";

export default function Sidebar({ filters, update, onReset }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="field md:hidden" aria-expanded={open}
        onClick={() => setOpen(!open)}>
        {open ? "Hide filters" : "Show filters"}
      </button>
      <aside className={`h-fit space-y-6 rounded border border-slate-200 bg-white p-4 ${open ? "" : "hidden md:block"}`}>
        <StateSelect value={filters.state} onChange={(state) => update({ state })} />
        <CheckboxGroup label="Status" options={STATUSES} selected={filters.status}
          onChange={(status) => update({ status })} />
        <CapitalSlider min={filters.min_capital} max={filters.max_capital}
          onChange={(min_capital, max_capital) => update({ min_capital, max_capital })} />
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Date incorporated</legend>
          <label className="block">
            <span className="mb-1 block text-xs text-slate-500">From</span>
            <input className="field" type="date" value={filters.incorporated_from}
              max={filters.incorporated_to || undefined}
              onChange={(e) => update({ incorporated_from: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-slate-500">To</span>
            <input className="field" type="date" value={filters.incorporated_to}
              min={filters.incorporated_from || undefined}
              onChange={(e) => update({ incorporated_to: e.target.value })} />
          </label>
        </fieldset>
        <button type="button" className="text-sm underline" onClick={onReset}>Reset filters</button>
      </aside>
    </>
  );
}