import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { currentUser, updateProfile } = useAuth();
  const [form, setForm] = useState({
    username: currentUser.username,
    bio: currentUser.bio || '',
  });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); setSuccess(''); setError(''); }

  function handleSave(e) {
    e.preventDefault();
    if (!form.username.trim()) { setError('Gebruikersnaam is verplicht.'); return; }
    const result = updateProfile({
      username: form.username.trim(),
      bio: form.bio.trim(),
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(form.username.trim())}`,
    });
    if (result.error) { setError(result.error); return; }
    setSuccess('Profiel opgeslagen!');
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Mijn profiel</h1>
      </div>

      <div className="profile-layout">
        <div className="profile-card">
          <img
            src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(form.username || currentUser.username)}`}
            alt={currentUser.username}
            className="profile-avatar"
          />
          <h2 className="profile-username">{form.username || currentUser.username}</h2>
          <p className="profile-email">{currentUser.email}</p>
          {form.bio && <p className="profile-bio">{form.bio}</p>}
          <p className="profile-joined">
            Lid sinds {new Date(currentUser.createdAt).toLocaleDateString('nl-NL', { year: 'numeric', month: 'long' })}
          </p>
        </div>

        <div className="profile-form-section">
          <h2 className="section-title">Profiel bewerken</h2>
          <form onSubmit={handleSave} className="profile-form">
            <div className="form-group">
              <label className="form-label">Gebruikersnaam</label>
              <input
                className="input"
                value={form.username}
                onChange={e => set('username', e.target.value)}
                required
                minLength={3}
              />
            </div>
            <div className="form-group">
              <label className="form-label">E-mailadres</label>
              <input
                className="input"
                value={currentUser.email}
                disabled
                style={{ opacity: 0.5, cursor: 'not-allowed' }}
              />
              <p className="form-hint">E-mailadres kan niet worden gewijzigd.</p>
            </div>
            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea
                className="input"
                rows={4}
                value={form.bio}
                onChange={e => set('bio', e.target.value)}
                placeholder="Vertel iets over jezelf als fotograaf..."
              />
            </div>
            {error && <p className="form-error">{error}</p>}
            {success && <p className="form-success">{success}</p>}
            <button type="submit" className="btn-primary">Opslaan</button>
          </form>
        </div>
      </div>
    </div>
  );
}
