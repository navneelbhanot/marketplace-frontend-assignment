import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/errors';

const DEMO = { email: 'john.doe@example.com', password: 'password123' };

export default function Login() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Send the user back to the page they were trying to reach.
  const from = location.state?.from;
  const destination = from ? `${from.pathname}${from.search ?? ''}` : '/products';

  if (isAuthenticated) return <Navigate to={destination} replace />;

  const handleChange = (event) => setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Login failed. Please try again.'));
      setSubmitting(false);
    }
  };

  return (
    <section className="auth card">
      <h1>Log in</h1>
      <p className="muted">Sign in to browse products and manage your cart.</p>
      <form onSubmit={handleSubmit}>
        <label className="field">
          <span>Email</span>
          <input type="email" name="email" autoComplete="username" required value={form.email} onChange={handleChange} />
        </label>
        <label className="field">
          <span>Password</span>
          <input type="password" name="password" autoComplete="current-password" required value={form.password} onChange={handleChange} />
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <button type="button" className="btn btn-ghost btn-block" onClick={() => setForm(DEMO)}>
        Fill demo credentials
      </button>
    </section>
  );
}
