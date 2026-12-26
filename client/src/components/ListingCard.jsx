import { Link } from "react-router-dom";
import { formatDate } from "../utils/format.js";

// Receives one listing as a prop and displays it.
export default function ListingCard({ listing }) {
  return (
    <div className="card h-100">
      {listing.image_url ? (
        <img className="listing-img" src={listing.image_url} alt={listing.title} />
      ) : (
        <div className="no-img">No photo</div>
      )}
      <div className="card-body d-flex flex-column">
        <h5>{listing.title}</h5>
        <p className="small text-muted mb-2">
          {listing.category?.name} from {listing.donor?.org_name}
        </p>
        <p className="small mb-3">
          <strong>{listing.available_servings}</strong> of {listing.total_servings} servings left
          <br />
          Pick up by {formatDate(listing.expiry_date)}
        </p>
        <Link className="btn btn-success btn-sm mt-auto" to={`/listings/${listing.id}`}>View details</Link>
      </div>
    </div>
  );
}
