import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const body = { name: form.name, email: form.email, password: form.password };
    if (form.phone.trim()) body.phone = form.phone.trim();
    try {
      await signup(body);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <form className="form narrow" onSubmit={submit}>
      <h1>Create an account</h1>
      <ErrorMessage error={error} />
      <label>
        Full name
        <input name="name" required autoComplete="name" value={form.name} onChange={update} />
      </label>
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" value={form.email} onChange={update} />
      </label>
      <label>
        Phone (optional)
        <input name="phone" type="tel" autoComplete="tel" placeholder="+234 803 123 4567" value={form.phone} onChange={update} />
      </label>
      <label>
        Password (8+ characters)
        <input
          name="password"
          type="password"
          required
          minLength="8"
          autoComplete="new-password"
          value={form.password}
          onChange={update}
        />
      </label>
      <button type="submit" disabled={busy}>
        {busy ? 'Creating account...' : 'Sign up'}
      </button>
      <p className="muted">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </form>
  );
}
