import { useEffect, useState } from "react";
import { CAPITAL_STEPS, STATES, STATUSES, formatCapital } from "../utils.js";

export default function Filters({ filters, update }) {
  const [stateText, setStateText] = useState(filters.state);
  useEffect(() => setStateText(filters.state), [filters.state]);

  const onState = (text) => {
    setStateText(text);
    const match = STATES.find((s) => s.toLowerCase() === text.toLowerCase());
    if (match) update({ state: match });
    else if (filters.state) update({ state: "" });
  };
  const toggle = (s) =>
    update({
      status: filters.status.includes(s)
        ? filters.status.filter((x) => x !== s)
        : [...filters.status, s],
    });
  const capital = (key, label) => (
    <label className="block">
      {label}
      <select className="field" value={filters[key]} onChange={(e) => {
        const v = Number(e.target.value);
        const other = key === "min_capital" ? "max_capital" : "min_capital";
        const crossed = key === "min_capital" ? v > filters[other] : v < filters[other];
        update({ [key]: v, ...(crossed && { [other]: v }) });
      }}>
        {CAPITAL_STEPS.map((v) => <option key={v} value={v}>{formatCapital(v)}</option>)}
      </select>
    </label>
  );

  return (
    <aside className="space-y-4">
      <label className="block">
        State or UT
        <input className="field" list="states" value={stateText} placeholder="Start typing"
          onChange={(e) => onState(e.target.value)} />
        <datalist id="states">{STATES.map((s) => <option key={s} value={s} />)}</datalist>
      </label>
      <fieldset>
        <legend>Status</legend>
        {STATUSES.map((s) => (
          <label key={s} className="flex gap-2">
            <input type="checkbox" checked={filters.status.includes(s)} onChange={() => toggle(s)} />
            {s}
          </label>
        ))}
      </fieldset>
      {capital("min_capital", "Minimum capital")}
      {capital("max_capital", "Maximum capital")}
    </aside>
  );
}
