import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getErrorMessage, listingsApi } from "../services/api.js";
import { useApi } from "../hooks/useApi.js";
import { useAuth } from "../hooks/useAuth.js";
import { toInputDate } from "../utils/format.js";
import VerificationBanner from "../components/VerificationBanner.jsx";
import { ErrorAlert, Loader } from "../components/Feedback.jsx";

// Used for both creating (/donor/new) and editing (/donor/edit/:id).
export default function ListingForm() {
  const { id } = useParams(); // undefined when creating
  const { user } = useAuth();
  const navigate = useNavigate();
  const categories = useApi(() => listingsApi.categories(), []);

  const [form, setForm] = useState({
    title: "", description: "", category_id: "", total_servings: "",
    available_from: "", expiry_date: "", pickup_address: user.address || "",
  });
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // When editing, load the listing and fill in the form.
  useEffect(() => {
    if (!id) return;
    listingsApi.get(id)
      .then((listing) => setForm({
        title: listing.title,
        description: listing.description,
        category_id: listing.category_id,
        total_servings: listing.total_servings,
        available_from: toInputDate(listing.available_from),
        expiry_date: toInputDate(listing.expiry_date),
        pickup_address: listing.pickup_address,
      }))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      // FormData is the browser's version of Postman's form-data.
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, value));
      // The inputs hold local time; the API needs an exact moment.
      formData.set("available_from", new Date(form.available_from).toISOString());
      formData.set("expiry_date", new Date(form.expiry_date).toISOString());
      if (image) formData.append("image", image); // must match upload.single("image")

      if (id) await listingsApi.update(id, formData);
      else await listingsApi.create(formData);
      navigate("/donor");
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="mx-auto" style={{ maxWidth: 700 }}>
      <VerificationBanner />
      <form className="card card-body" onSubmit={handleSubmit}>
        <h3>{id ? "Edit listing" : "Post surplus food"}</h3>
        <ErrorAlert message={error || categories.error} />

        <label className="form-label" htmlFor="title">Title</label>
        <input id="title" className="form-control mb-3" name="title" maxLength={120} value={form.title} onChange={handleChange} required />

        <label className="form-label" htmlFor="description">Description (contents, allergens, storage)</label>
        <textarea id="description" className="form-control mb-3" rows={3} name="description" maxLength={2000} value={form.description} onChange={handleChange} required />

        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label" htmlFor="category_id">Category</label>
            <select id="category_id" className="form-select" name="category_id" value={form.category_id} onChange={handleChange} required>
              <option value="">Choose...</option>
              {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label" htmlFor="total_servings">Total servings</label>
            <input id="total_servings" className="form-control" type="number" min="1" max="10000" name="total_servings" value={form.total_servings} onChange={handleChange} required />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label" htmlFor="available_from">Pickup from</label>
            <input id="available_from" className="form-control" type="datetime-local" name="available_from" value={form.available_from} onChange={handleChange} required />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label" htmlFor="expiry_date">Pickup until</label>
            <input id="expiry_date" className="form-control" type="datetime-local" name="expiry_date" value={form.expiry_date} onChange={handleChange} required />
          </div>
        </div>

        <label className="form-label" htmlFor="pickup_address">Pickup address</label>
        <input id="pickup_address" className="form-control mb-3" name="pickup_address" maxLength={255} value={form.pickup_address} onChange={handleChange} required />

        <label className="form-label" htmlFor="image">Photo (optional, JPG, PNG or WEBP, up to 2 MB)</label>
        <input id="image" className="form-control mb-3" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setImage(e.target.files[0] || null)} />

        <button className="btn btn-success" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
      </form>
    </div>
  );
}
