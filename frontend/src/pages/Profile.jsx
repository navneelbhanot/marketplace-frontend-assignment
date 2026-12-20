import { useCallback, useState } from 'react';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import { useAuth } from '../hooks/useAuth';
import { useFetch } from '../hooks/useFetch';
import { getProfile, updateProfile } from '../services/api';
import { getErrorMessage } from '../utils/errors';
import { formatDate } from '../utils/format';

function ProfileForm({ profile, onSaved }) {
  const [form, setForm] = useState({
    firstName: profile.firstName ?? '',
    lastName: profile.lastName ?? '',
    phone: profile.phone ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const handleChange = (event) => setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setStatus({ type: '', message: '' });
    try {
      const updated = await updateProfile({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
      });
      onSaved(updated);
      setStatus({ type: 'success', message: 'Profile updated.' });
    } catch (err) {
      setStatus({ type: 'error', message: getErrorMessage(err, 'Could not update your profile.') });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card profile-form" onSubmit={handleSubmit}>
      <h2>Edit details</h2>
      <label className="field">
        <span>First name</span>
        <input name="firstName" autoComplete="given-name" required value={form.firstName} onChange={handleChange} />
      </label>
      <label className="field">
        <span>Last name</span>
        <input name="lastName" autoComplete="family-name" required value={form.lastName} onChange={handleChange} />
      </label>
      <label className="field">
        <span>Phone</span>
        <input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={handleChange} />
      </label>
      {status.type === 'error' && <ErrorMessage message={status.message} />}
      {status.type === 'success' && <div className="alert alert-success" role="status">{status.message}</div>}
      <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
    </form>
  );
}

export default function Profile() {
  const { updateUser } = useAuth();
  const loadProfile = useCallback(() => getProfile(), []);
  const { data, loading, error, retry } = useFetch(loadProfile);
  const [saved, setSaved] = useState(null);
  const profile = saved ?? data;

  if (loading && !profile) return <Loader label="Loading profile" />;
  if (error || !profile) return <ErrorMessage message={error || 'Profile unavailable.'} onRetry={retry} />;

  const { address } = profile;
  const handleSaved = (updated) => {
    setSaved(updated);
    updateUser(updated); // keep the navbar name in sync
  };

  return (
    <section>
      <h1>Profile</h1>
      <div className="profile-layout">
        <div className="card">
          <h2>{profile.firstName} {profile.lastName}</h2>
          <dl className="specs">
            <div><dt>Email</dt><dd>{profile.email}</dd></div>
            <div><dt>Role</dt><dd>{profile.role}</dd></div>
            <div><dt>Phone</dt><dd>{profile.phone || 'Not set'}</dd></div>
            <div><dt>Member since</dt><dd>{formatDate(profile.createdAt)}</dd></div>
            {address && (
              <div>
                <dt>Address</dt>
                <dd>{[address.street, address.city, address.state, address.zipCode, address.country].filter(Boolean).join(', ')}</dd>
              </div>
            )}
          </dl>
        </div>
        <ProfileForm profile={profile} onSaved={handleSaved} />
      </div>
    </section>
  );
}
