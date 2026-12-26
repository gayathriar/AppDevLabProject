import { useState } from "react";
import { listingsApi } from "../services/api.js";
import { useApi } from "../hooks/useApi.js";
import ListingCard from "../components/ListingCard.jsx";
import VerificationBanner from "../components/VerificationBanner.jsx";
import { EmptyState, ErrorAlert, Loader } from "../components/Feedback.jsx";

const NO_FILTERS = { q: "", categoryId: "", minServings: "", sort: "pickup" };

export default function BrowseListings() {
  const [form, setForm] = useState(NO_FILTERS); // what is typed
  const [filters, setFilters] = useState(NO_FILTERS); // what was last searched
  const [page, setPage] = useState(1);

  const categories = useApi(() => listingsApi.categories(), []);
  // Searches again whenever filters or page change.
  const { data, loading, error } = useApi(
    () => listingsApi.search({ ...filters, page, limit: 9 }),
    [filters, page]
  );

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const applyFilters = (newFilters) => {
    setForm(newFilters);
    setFilters(newFilters);
    setPage(1);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    applyFilters(form);
  };

  return (
    <>
      <VerificationBanner />
      <h2>Available food</h2>

      <form className="row g-2 my-3" onSubmit={handleSearch}>
        <div className="col-md-4">
          <input className="form-control" name="q" aria-label="Keyword" placeholder="Search by keyword" value={form.q} onChange={handleChange} />
        </div>
        <div className="col-md-2">
          <select className="form-select" name="categoryId" aria-label="Category" value={form.categoryId} onChange={handleChange}>
            <option value="">All categories</option>
            {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="col-md-2">
          <input className="form-control" type="number" min="1" name="minServings" aria-label="Minimum servings" placeholder="Min. servings" value={form.minServings} onChange={handleChange} />
        </div>
        <div className="col-md-2">
          <select className="form-select" name="sort" aria-label="Sort by" value={form.sort} onChange={handleChange}>
            <option value="pickup">Ending soonest</option>
            <option value="newest">Newest</option>
            <option value="servings">Most servings</option>
          </select>
        </div>
        <div className="col-md-2 d-flex gap-2">
          <button className="btn btn-success">Search</button>
          <button type="button" className="btn btn-outline-secondary" onClick={() => applyFilters(NO_FILTERS)}>Reset</button>
        </div>
      </form>

      <ErrorAlert message={error || categories.error} />
      {loading && <Loader />}
      {!loading && !error && data.data.length === 0 && <EmptyState text="No food matches your search right now." />}

      {!loading && !error && data.data.length > 0 && (
        <>
          <div className="row g-3">
            {data.data.map((listing) => (
              <div className="col-md-6 col-lg-4" key={listing.id}>
                <ListingCard listing={listing} />
              </div>
            ))}
          </div>
          <div className="d-flex justify-content-center align-items-center gap-3 mt-4">
            <button className="btn btn-outline-success btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span className="small">Page {data.page} of {data.totalPages} ({data.total} listings)</span>
            <button className="btn btn-outline-success btn-sm" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </>
      )}
    </>
  );
}
