export function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}

// API date -> value for <input type="datetime-local">, in local time.
export function toInputDate(value) {
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

// EXPIRED is not stored in the database; it is worked out from expiry_date.
export function listingStatus(listing) {
  const ended = new Date(listing.expiry_date) <= new Date();
  return listing.status !== "CANCELLED" && ended ? "EXPIRED" : listing.status;
}
