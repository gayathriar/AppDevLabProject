const COLORS = {
  AVAILABLE: "success",
  "FULLY CLAIMED": "secondary",
  CANCELLED: "danger",
  EXPIRED: "dark",
  CONFIRMED: "primary",
  COMPLETED: "success",
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
};

export default function StatusBadge({ status }) {
  return <span className={`badge text-bg-${COLORS[status] || "secondary"}`}>{status}</span>;
}
