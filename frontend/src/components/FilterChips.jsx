import { formatCapital } from "../utils.js";

export default function FilterChips({ filters: f, update }) {
  const chips = [
    f.name && [`Name: ${f.name}`, { name: "" }],
    f.company_number && [`Number: ${f.company_number}`, { company_number: "" }],
    f.state && [f.state, { state: "" }],
    ...f.status.map((s) => [s, { status: f.status.filter((x) => x !== s) }]),
    f.min_capital > 0 && [`From ${formatCapital(f.min_capital)}`, { min_capital: 0 }],
    f.max_capital < 1e8 && [`Up to ${formatCapital(f.max_capital)}`, { max_capital: 1e8 }],
    f.incorporated_from && [`Incorporated from ${f.incorporated_from}`, { incorporated_from: "" }],
    f.incorporated_to && [`Incorporated through ${f.incorporated_to}`, { incorporated_to: "" }],
  ].filter(Boolean);

  return (
    <div className="flex flex-wrap gap-2">
      {chips.map(([label, change]) => (
        <button key={label} className="rounded-full bg-slate-200 px-3 py-1 text-sm"
          onClick={() => update(change)} aria-label={`Remove ${label}`}>{label} ×</button>
      ))}
    </div>
  );
}
