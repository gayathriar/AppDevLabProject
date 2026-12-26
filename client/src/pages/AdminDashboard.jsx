import { useState } from "react";
import { adminApi, getErrorMessage } from "../services/api.js";
import { useApi } from "../hooks/useApi.js";
import { formatDate } from "../utils/format.js";
import { EmptyState, ErrorAlert, Loader, StatCard } from "../components/Feedback.jsx";

const TABS = ["PENDING", "APPROVED", "REJECTED"];

export default function AdminDashboard() {
  const [tab, setTab] = useState("PENDING");
  const stats = useApi(() => adminApi.stats(), []);
  const users = useApi(() => adminApi.users(tab), [tab]); // loads again when the tab changes
  const [error, setError] = useState("");

  const setVerification = async (id, status) => {
    setError("");
    try {
      await adminApi.setVerification(id, status);
      users.reload();
      stats.reload();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const s = stats.data;
  const list = (users.data || []).filter((u) => u.role !== "ADMIN");

  return (
    <>
      <h2 className="mb-3">Admin dashboard</h2>
      <ErrorAlert message={error || stats.error || users.error} />

      {s && (
        <div className="row g-3 mb-4">
          <StatCard label="Pending verifications" value={s.pendingVerifications} />
          <StatCard label="Donors" value={s.donors} />
          <StatCard label="Recipients" value={s.recipients} />
          <StatCard label="Total listings" value={s.totalListings} />
          <StatCard label="Active listings" value={s.activeListings} />
          <StatCard label="Active claims" value={s.activeClaims} />
          <StatCard label="Completed pickups" value={s.completedPickups} />
          <StatCard label="Servings redistributed" value={s.servingsRedistributed} />
        </div>
      )}

      <ul className="nav nav-tabs mb-3">
        {TABS.map((name) => (
          <li className="nav-item" key={name}>
            <button className={`nav-link ${tab === name ? "active" : ""}`} onClick={() => setTab(name)}>{name}</button>
          </li>
        ))}
      </ul>

      {users.loading && <Loader />}
      {!users.loading && !users.error && list.length === 0 && <EmptyState text="No organisations here." />}
      {!users.loading && list.length > 0 && (
        <table className="table align-middle bg-white">
          <thead>
            <tr><th>Organisation</th><th>Role</th><th>Contact</th><th>Registered</th><th>Action</th></tr>
          </thead>
          <tbody>
            {list.map((u) => (
              <tr key={u.id}>
                <td>{u.org_name}<div className="small text-muted">{u.address}</div></td>
                <td>{u.role}</td>
                <td>{u.name}<div className="small text-muted">{u.email} {u.phone}</div></td>
                <td>{formatDate(u.create_date)}</td>
                <td>
                  {tab !== "APPROVED" && <button className="btn btn-sm btn-success me-2" onClick={() => setVerification(u.id, "APPROVED")}>Approve</button>}
                  {tab !== "REJECTED" && <button className="btn btn-sm btn-outline-danger" onClick={() => setVerification(u.id, "REJECTED")}>Reject</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
