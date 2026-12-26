import { useState } from "react";
import { useAuth } from "../hooks/useAuth.js";
import { getErrorMessage } from "../services/api.js";
import { ErrorAlert } from "./Feedback.jsx";

// Shown to donors and recipients until an admin approves them.
export default function VerificationBanner() {
  const { user, refreshUser } = useAuth();
  const [error, setError] = useState("");

  if (user.role === "ADMIN" || user.verification_status === "APPROVED") return null;

  if (user.verification_status === "REJECTED") {
    return <ErrorAlert message="Your organisation was not approved. Please contact the admin." />;
  }

  const checkAgain = async () => {
    setError("");
    try {
      await refreshUser();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <ErrorAlert message={error} />
      <div className="alert alert-warning d-flex justify-content-between align-items-center">
        <span>Your account is awaiting admin approval. You can browse, but not post or claim food yet.</span>
        <button className="btn btn-sm btn-outline-dark" onClick={checkAgain}>Check again</button>
      </div>
    </>
  );
}
