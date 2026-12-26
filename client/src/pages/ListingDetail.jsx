import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getErrorMessage, listingsApi } from "../services/api.js";
import { useApi } from "../hooks/useApi.js";
import { useAuth } from "../hooks/useAuth.js";
import { formatDate, listingStatus } from "../utils/format.js";
import StatusBadge from "../components/StatusBadge.jsx";
import VerificationBanner from "../components/VerificationBanner.jsx";
import { ErrorAlert, Loader } from "../components/Feedback.jsx";

export default function ListingDetail() {
  const { id } = useParams(); // the :id part of the URL
  const { user } = useAuth();
  const { data: listing, error, reload } = useApi(() => listingsApi.get(id), [id]);
  const [servings, setServings] = useState(1);
  const [claim, setClaim] = useState(null);
  const [claimError, setClaimError] = useState("");
  const [saving, setSaving] = useState(false);

  if (error) return <ErrorAlert message={error} />;
  if (!listing) return <Loader />;

  const status = listingStatus(listing);
  const canClaim =
    user.role === "RECIPIENT" && user.verification_status === "APPROVED" && status === "AVAILABLE" && !claim;

  const handleClaim = async (e) => {
    e.preventDefault();
    setClaimError("");
    setSaving(true);
    try {
      setClaim(await listingsApi.claim(id, Number(servings)));
    } catch (err) {
      setClaimError(getErrorMessage(err));
    } finally {
      setSaving(false);
      reload(); // show the latest servings
    }
  };

  return (
    <>
      <VerificationBanner />
      <div className="row g-4">
        <div className="col-lg-7">
          {listing.image_url && (
            <img className="img-fluid rounded mb-3" src={listing.image_url} alt={listing.title} />
          )}
          <h2>{listing.title} <StatusBadge status={status} /></h2>
          <p className="text-muted">{listing.category?.name} from {listing.donor?.org_name}</p>
          <p>{listing.description}</p>
        </div>

        <div className="col-lg-5">
          <div className="card card-body mb-3">
            <h5>Pickup details</h5>
            <p className="mb-1"><strong>Servings left:</strong> {listing.available_servings} of {listing.total_servings}</p>
            <p className="mb-1"><strong>From:</strong> {formatDate(listing.available_from)}</p>
            <p className="mb-1"><strong>Until:</strong> {formatDate(listing.expiry_date)}</p>
            <p className="mb-1"><strong>Address:</strong> {listing.pickup_address}</p>
            <p className="mb-0"><strong>Phone:</strong> {listing.donor?.phone || "Not given"}</p>
          </div>

          <ErrorAlert message={claimError} />

          {claim && (
            <div className="alert alert-success">
              You claimed {claim.servings} serving(s). Show this code at pickup:
              <div className="pickup-code">{claim.pickup_code}</div>
              You can also find it in <Link to="/recipient">My claims</Link>.
            </div>
          )}

          {canClaim && (
            <form className="card card-body" onSubmit={handleClaim}>
              <label className="form-label" htmlFor="servings">Servings to claim</label>
              <input id="servings" className="form-control mb-3" type="number" min="1" max={listing.available_servings}
                value={servings} onChange={(e) => setServings(e.target.value)} required />
              <button className="btn btn-success" disabled={saving}>{saving ? "Claiming..." : "Claim food"}</button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
