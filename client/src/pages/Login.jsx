import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { getErrorMessage } from "../services/api.js";
import { ErrorAlert } from "../components/Feedback.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <form className="card card-body mx-auto" style={{ maxWidth: 420 }} onSubmit={handleSubmit}>
      <h3>Log in</h3>
      <ErrorAlert message={error} />

      <label className="form-label" htmlFor="email">Email</label>
      <input id="email" type="email" className="form-control mb-3"
        value={email} onChange={(e) => setEmail(e.target.value)} required />

      <label className="form-label" htmlFor="password">Password</label>
      <input id="password" type="password" className="form-control mb-3"
        value={password} onChange={(e) => setPassword(e.target.value)} required />

      <button type="submit" className="btn btn-success">Log in</button>
    </form>
  );
}
