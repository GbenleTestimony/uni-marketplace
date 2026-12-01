import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { CATEGORIES, CONDITIONS } from '../constants.js';
import ErrorMessage from '../components/ErrorMessage.jsx';

const EMPTY = {
  title: '',
  description: '',
  category: 'devices',
  price: '',
  condition: 'used',
  location: '',
  contactEmail: '',
  contactPhone: '',
  images: '', // one image URL per line
  status: 'active',
};

// Used for both /sell (create) and /listings/:id/edit (edit).
export default function ListingForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(editing);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;
    api
      .listing(id)
      .then(({ data }) =>
        setForm({
          title: data.title,
          description: data.description,
          category: data.category,
          price: String(data.price),
          condition: data.condition || 'used',
          location: data.location || '',
          contactEmail: data.contactEmail || '',
          contactPhone: data.contactPhone || '',
          images: (data.images || []).join('\n'),
          status: data.status,
        })
      )
      .catch(setError)
      .finally(() => setLoading(false));
  }, [editing, id]);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const images = form.images
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    // Only send optional fields that have a value; the server rejects empty strings.
    const body = {
      title: form.title,
      description: form.description,
      category: form.category,
      price: Number(form.price),
      condition: form.condition,
      images,
    };
    if (form.location.trim()) body.location = form.location.trim();
    if (form.contactEmail.trim()) body.contactEmail = form.contactEmail.trim();
    if (form.contactPhone.trim()) body.contactPhone = form.contactPhone.trim();
    if (editing && form.status !== 'hidden') body.status = form.status;

    try {
      const { data } = editing ? await api.updateListing(id, body) : await api.createListing(body);
      navigate(`/listings/${data._id}`);
    } catch (err) {
      setError(err);
      setSaving(false);
    }
  };

  if (loading) return <p className="muted">Loading...</p>;

  return (
    <form className="form" onSubmit={submit}>
      <h1>{editing ? 'Edit listing' : 'Sell an item'}</h1>
      <ErrorMessage error={error} />

      <label>
        Title
        <input name="title" required minLength="3" maxLength="120" value={form.title} onChange={update} />
      </label>

      <label>
        Description
        <textarea
          name="description"
          rows="5"
          required
          minLength="10"
          maxLength="2000"
          value={form.description}
          onChange={update}
        />
      </label>

      <div className="two-col">
        <label>
          Category
          <select name="category" value={form.category} onChange={update}>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Condition
          <select name="condition" value={form.condition} onChange={update}>
            {CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="two-col">
        <label>
          Price (NGN)
          <input name="price" type="number" min="0" required value={form.price} onChange={update} />
        </label>
        <label>
          Location
          <input name="location" maxLength="120" placeholder="e.g. Yaba, Lagos" value={form.location} onChange={update} />
        </label>
      </div>

      <div className="two-col">
        <label>
          Contact email
          <input
            name="contactEmail"
            type="email"
            placeholder="Leave blank to use your account email"
            value={form.contactEmail}
            onChange={update}
          />
        </label>
        <label>
          Contact phone (optional)
          <input name="contactPhone" type="tel" placeholder="+234 803 123 4567" value={form.contactPhone} onChange={update} />
        </label>
      </div>

      <label>
        Image URLs (https only, one per line, max 5)
        <textarea name="images" rows="3" value={form.images} onChange={update} />
      </label>

      {editing && form.status !== 'hidden' && (
        <label>
          Status
          <select name="status" value={form.status} onChange={update}>
            <option value="active">Active</option>
            <option value="sold">Sold</option>
          </select>
        </label>
      )}

      <button type="submit" disabled={saving}>
        {saving ? 'Saving...' : editing ? 'Save changes' : 'Publish listing'}
      </button>
    </form>
  );
}
