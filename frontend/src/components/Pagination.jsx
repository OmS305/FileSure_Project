export default function Pagination({ page, totalPages, onPage }) {
  const button = (label, target, disabled) => (
    <button className="rounded border border-slate-300 bg-white px-3 py-1 disabled:opacity-40"
      disabled={disabled} onClick={() => onPage(target)}>{label}</button>
  );
  return (
    <nav className="mt-4 flex items-center gap-3" aria-label="Pages">
      {button("Previous", page - 1, page <= 1)}
      <span>Page {page} of {totalPages}</span>
      {button("Next", page + 1, page >= totalPages)}
    </nav>
  );
}
