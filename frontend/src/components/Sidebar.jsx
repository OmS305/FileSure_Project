import { STATUSES } from "../utils.js";
import CapitalSlider from "./CapitalSlider.jsx";
import CheckboxGroup from "./CheckboxGroup.jsx";
import StateSelect from "./StateSelect.jsx";

export default function Sidebar({ filters, update, onReset }) {
  return (
    <aside className="h-fit space-y-6 rounded border border-slate-200 bg-white p-4">
      <StateSelect value={filters.state} onChange={(state) => update({ state })} />
      <CheckboxGroup label="Status" options={STATUSES} selected={filters.status}
        onChange={(status) => update({ status })} />
      <CapitalSlider min={filters.min_capital} max={filters.max_capital}
        onChange={(min_capital, max_capital) => update({ min_capital, max_capital })} />
      <button className="text-sm underline" onClick={onReset}>Reset filters</button>
    </aside>
  );
}
