// Small shared pieces for the loading, error and empty states.
export function Loader() {
  return <p className="text-muted">Loading...</p>;
}

export function ErrorAlert({ message }) {
  if (!message) return null;
  return <div className="alert alert-danger">{message}</div>;
}

export function EmptyState({ text }) {
  return <div className="text-center text-muted bg-white border rounded p-5">{text}</div>;
}

export function StatCard({ label, value }) {
  return (
    <div className="col-6 col-md-3">
      <div className="card card-body h-100">
        <div className="fs-3 fw-bold">{value}</div>
        <div className="small text-muted">{label}</div>
      </div>
    </div>
  );
}
