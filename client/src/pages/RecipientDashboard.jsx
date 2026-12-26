import { useState } from "react";
import { Link } from "react-router-dom";
import { claimsApi, getErrorMessage } from "../services/api.js";
import { useApi } from "../hooks/useApi.js";
import { formatDate } from "../utils/format.js";
import StatusBadge from "../components/StatusBadge.jsx";
import VerificationBanner from "../components/VerificationBanner.jsx";
import { EmptyState, ErrorAlert, Loader, StatCard } from "../components/Feedback.jsx";

function ReviewForm({ onSubmit }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ rating: Number(rating), comment });
  };

  return (
    <form className="d-flex gap-2 mt-3" onSubmit={handleSubmit}>
      <select className="form-select form-select-sm w-auto" aria-label="Rating" value={rating} onChange={(e) => setRating(e.target.value)}>
        {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 5</option>)}
      </select>
      <input className="form-control form-control-sm" aria-label="Comment" placeholder="Comment (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
      <button className="btn btn-sm btn-success text-nowrap">Send review</button>
    </form>
  );
}

export default function RecipientDashboard() {
  const claims = useApi(() => claimsApi.mine(), []);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const run = async (action, successText) => {
    setMessage("");
    setError("");
    try {
      await action();
      setMessage(successText);
      claims.reload();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const cancelClaim = (claim) => {
    if (window.confirm("Cancel this claim? The servings go back to the listing.")) {
      run(() => claimsApi.cancel(claim.id), "Claim cancelled.");
    }
  };

  const list = claims.data || [];
  const completed = list.filter((c) => c.status === "COMPLETED");

  return (
    <>
      <VerificationBanner />
      <h2 className="mb-3">My claims</h2>

      <div className="row g-3 mb-4">
        <StatCard label="Active claims" value={list.filter((c) => c.status === "CONFIRMED").length} />
        <StatCard label="Completed pickups" value={completed.length} />
        <StatCard label="Servings collected" value={completed.reduce((sum, c) => sum + c.servings, 0)} />
        <StatCard label="Reviews to write" value={completed.filter((c) => !c.review).length} />
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      <ErrorAlert message={error || claims.error} />
      {claims.loading && !claims.data && <Loader />}
      {claims.data && list.length === 0 && <EmptyState text="You haven't claimed any food yet." />}

      {list.map((claim) => (
        <div className="card card-body mb-3" key={claim.id}>
          <div className="d-flex justify-content-between flex-wrap gap-2">
            <div>
              <h5><Link to={`/listings/${claim.listing.id}`}>{claim.listing.title}</Link> <StatusBadge status={claim.status} /></h5>
              <div className="small text-muted">
                {claim.servings} serving(s) from {claim.listing.donor?.org_name}
                <br />
                {claim.listing.pickup_address}, by {formatDate(claim.listing.expiry_date)}
              </div>
            </div>
            {claim.status === "CONFIRMED" && (
              <div className="text-end">
                <div className="small text-muted">Pickup code</div>
                <div className="pickup-code">{claim.pickup_code}</div>
                <button className="btn btn-sm btn-outline-danger" onClick={() => cancelClaim(claim)}>Cancel claim</button>
              </div>
            )}
            {claim.review && <span>You rated this {claim.review.rating}/5</span>}
          </div>
          {claim.status === "COMPLETED" && !claim.review && (
            <ReviewForm onSubmit={(review) => run(() => claimsApi.review(claim.id, review), "Thank you for your review.")} />
          )}
        </div>
      ))}
    </>
  );
}
