import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { getErrorMessage } from "../services/api.js";
import { ErrorAlert } from "../components/Feedback.jsx";

const EMPTY = { name: "", email: "", password: "", role: "DONOR", org_name: "", phone: "", address: "" };

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // One handler for every field: the input's name says which value to change.
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form className="card card-body mx-auto" style={{ maxWidth: 560 }} onSubmit={handleSubmit}>
      <h3>Register your organisation</h3>
      <p className="small text-muted">An admin must approve your account before you can post or claim food.</p>
      <ErrorAlert message={error} />

      <label className="form-label" htmlFor="role">I am a</label>
      <select id="role" className="form-select mb-3" name="role" value={form.role} onChange={handleChange}>
        <option value="DONOR">Donor (hotel, caterer, event organiser)</option>
        <option value="RECIPIENT">Recipient (NGO, food bank)</option>
      </select>

      <label className="form-label" htmlFor="name">Your name</label>
      <input id="name" className="form-control mb-3" name="name" maxLength={100} value={form.name} onChange={handleChange} required />

      <label className="form-label" htmlFor="org_name">Organisation name</label>
      <input id="org_name" className="form-control mb-3" name="org_name" maxLength={150} value={form.org_name} onChange={handleChange} required />

      <label className="form-label" htmlFor="email">Email</label>
      <input id="email" className="form-control mb-3" type="email" name="email" value={form.email} onChange={handleChange} required />

      <label className="form-label" htmlFor="password">Password (at least 8 characters)</label>
      <input id="password" className="form-control mb-3" type="password" name="password" minLength={8} value={form.password} onChange={handleChange} required />

      <label className="form-label" htmlFor="phone">Phone (up to 10 digits)</label>
      <input id="phone" className="form-control mb-3" name="phone" maxLength={10} value={form.phone} onChange={handleChange} />

      <label className="form-label" htmlFor="address">Address</label>
      <input id="address" className="form-control mb-3" name="address" maxLength={255} value={form.address} onChange={handleChange} />

      <button className="btn btn-success" disabled={saving}>{saving ? "Creating..." : "Create account"}</button>
      <p className="small mt-3 mb-0">Already registered? <Link to="/login">Log in</Link></p>
    </form>
  );
}
