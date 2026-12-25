import CompanyCard from "./CompanyCard.jsx";
import Pagination from "./Pagination.jsx";

export default function Results({ data, error, loading, page, onPage }) {
  if (error) return <p role="alert" className="text-red-700">{error}. Try again shortly.</p>;
  if (loading) return <p role="status">Searching. The first search can take a minute.</p>;
  if (!data.total) {
    return (
      <p>No companies matched. Check the spelling, try fewer words or the previous name,
        search by company number, or remove some filters.</p>
    );
  }
  return (
    <>
      <p className="mb-2">{data.total} companies</p>
      <ul>{data.results.map((c) => <CompanyCard key={c.company_number} company={c} />)}</ul>
      <Pagination page={page} totalPages={data.total_pages} onPage={onPage} />
    </>
  );
}
