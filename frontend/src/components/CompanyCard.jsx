import { useState } from "react";
import { formatCapital } from "../utils.js";

function Detail({ label, value, wide }) {
  return (
    <div className={`rounded border border-slate-200 bg-slate-50 px-3 py-2 ${wide ? "sm:col-span-2" : ""}`}>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="break-words font-medium tabular-nums">{value}</dd>
    </div>
  );
}

export default function CompanyCard({ company: c }) {
  const [open, setOpen] = useState(false);
  const fullCapital = `₹${c.paid_up_capital_inr.toLocaleString("en-IN")}`;
  const shortCapital = formatCapital(c.paid_up_capital_inr);

  return (
    <li className="mb-3 overflow-hidden rounded-lg border border-slate-300 bg-white">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left hover:bg-slate-50">
        <span>
          <span className="block text-lg font-semibold">{c.name}</span>
          {c.reasons.length > 0 && (
            <span className="block text-sm text-emerald-700">{c.reasons.join("; ")}</span>
          )}
        </span>
        <span className="shrink-0 text-sm underline">{open ? "Hide details" : "Show details"}</span>
      </button>

      {!open ? (
        <dl className="grid gap-2 px-4 pb-4 sm:grid-cols-3">
          <Detail label="State" value={c.state} />
          <Detail label="Status" value={c.status} />
          <Detail label="Paid-up capital" value={shortCapital} />
        </dl>
      ) : (
        <dl className="grid gap-2 border-t border-slate-200 p-4 sm:grid-cols-2">
          <Detail label="Current name" value={c.name} wide />
          <Detail label="Previous name" value={c.old_name || "None recorded"} wide />
          <Detail label="Company number" value={c.company_number} />
          <Detail label="Date incorporated" value={c.incorporated} />
          <Detail label="State" value={c.state} />
          <Detail label="Status" value={c.status} />
          <Detail label="Paid-up capital"
            value={c.paid_up_capital_inr >= 1e5 ? `${fullCapital} (${shortCapital})` : fullCapital} />
        </dl>
      )}
    </li>
  );
}