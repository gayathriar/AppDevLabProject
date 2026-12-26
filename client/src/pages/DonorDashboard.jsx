import { useState } from "react";
import { Link } from "react-router-dom";
import { claimsApi, getErrorMessage, listingsApi, reviewsApi } from "../services/api.js";
import { useApi } from "../hooks/useApi.js";
import { formatDate, listingStatus } from "../utils/format.js";
import StatusBadge from "../components/StatusBadge.jsx";
import VerificationBanner from "../components/VerificationBanner.jsx";
import { EmptyState, ErrorAlert, Loader, StatCard } from "../components/Feedback.jsx";

// One claim, with a box for the recipient's pickup code.
function ClaimRow({ claim, onConfirm }) {
  const [code, setCode] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(claim.id, code);
  };

  return (
    <li className="list-group-item d-flex justify-content-between align-items-center flex-wrap gap-2">
      <span>
        <strong>{claim.recipient?.org_name}</strong>: {claim.servings} serving(s) <StatusBadge status={claim.status} />
        {claim.review && <span className="ms-2 small">Rated {claim.review.rating}/5</span>}
      </span>
      {claim.status === "CONFIRMED" && (
        <form className="d-flex gap-2" onSubmit={handleSubmit}>
          <input className="form-control form-control-sm" aria-label="Pickup code" placeholder="6-digit code"
            minLength={6} maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} required />
          <button className="btn btn-sm btn-success">Confirm</button>
        </form>
      )}
    </li>
  );
}

export default function DonorDashboard() {
  const listings = useApi(() => listingsApi.mine(), []); // each listing includes its claims
  const reviews = useApi(() => reviewsApi.received(), []);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Runs an action, shows the result, then reloads the list.
  const run = async (action, successText) => {
    setMessage("");
    setError("");
    try {
      await action();
      setMessage(successText);
      listings.reload();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const confirmPickup = (claimId, code) => run(() => claimsApi.complete(claimId, code), "Pickup confirmed.");

  const cancelListing = (listing) => {
    if (window.confirm(`Cancel "${listing.title}" and its open claims?`)) {
      run(() => listingsApi.cancel(listing.id), "Listing cancelled.");
    }
  };

  const list = listings.data || [];
  const allClaims = list.flatMap((listing) => listing.claims || []);

  return (
    <>
      <VerificationBanner />
      <div className="d-flex justify-content-between mb-3">
        <h2>My listings</h2>
        <Link className="btn btn-success align-self-center" to="/donor/new">Post food</Link>
      </div>

      <div className="row g-3 mb-4">
        <StatCard label="Active listings" value={list.filter((l) => listingStatus(l) === "AVAILABLE").length} />
        <StatCard label="Awaiting pickup" value={allClaims.filter((c) => c.status === "CONFIRMED").length} />
        <StatCard label="Completed pickups" value={allClaims.filter((c) => c.status === "COMPLETED").length} />
        <StatCard label={`Average rating (${reviews.data?.count ?? 0} reviews)`} value={reviews.data?.averageRating ?? "-"} />
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      <ErrorAlert message={error || listings.error} />
      {listings.loading && !listings.data && <Loader />}
      {listings.data && list.length === 0 && <EmptyState text="You haven't posted any food yet." />}

      {list.map((listing) => (
        <div className="card mb-3" key={listing.id}>
          <div className="card-body d-flex justify-content-between flex-wrap gap-2">
            <div>
              <h5><Link to={`/listings/${listing.id}`}>{listing.title}</Link> <StatusBadge status={listingStatus(listing)} /></h5>
              <div className="small text-muted">
                {listing.available_servings} of {listing.total_servings} servings left. Pick up by {formatDate(listing.expiry_date)}
              </div>
            </div>
            {listing.status !== "CANCELLED" && (
              <div>
                <Link className="btn btn-sm btn-outline-secondary me-2" to={`/donor/edit/${listing.id}`}>Edit</Link>
                <button className="btn btn-sm btn-outline-danger" onClick={() => cancelListing(listing)}>Cancel</button>
              </div>
            )}
          </div>
          {listing.claims?.length > 0 && (
            <ul className="list-group list-group-flush">
              {listing.claims.map((claim) => <ClaimRow key={claim.id} claim={claim} onConfirm={confirmPickup} />)}
            </ul>
          )}
        </div>
      ))}
    </>
  );
}
