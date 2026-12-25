const OPTIONS = [
  ["relevance:asc", "Best match"],
  ["name:asc", "Name A to Z"],
  ["name:desc", "Name Z to A"],
  ["capital:asc", "Capital, low to high"],
  ["capital:desc", "Capital, high to low"],
  ["incorporated:desc", "Date incorporated, newest to oldest"],
  ["incorporated:asc", "Date incorporated, oldest to newest"],
];

export default function SortSelect({ filters, update }) {
  return (
    <select className="ml-auto rounded border border-slate-300 bg-white p-1" aria-label="Sort"
      value={`${filters.sort_by}:${filters.order}`}
      onChange={(e) => {
        const [sort_by, order] = e.target.value.split(":");
        update({ sort_by, order });
      }}>
      {OPTIONS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
    </select>
  );
}
