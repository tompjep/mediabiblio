import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '', bio: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Wachtwoorden komen niet overeen.'); return; }
    if (form.password.length < 6) { setError('Wachtwoord moet minstens 6 tekens bevatten.'); return; }
    setLoading(true);
    const result = register({ username: form.username, email: form.email, password: form.password, bio: form.bio });
    setLoading(false);
    if (result.error) { setError(result.error); return; }
    navigate('/dashboard');
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
        </div>
        <h1 className="auth-title">Account aanmaken</h1>
        <p className="auth-subtitle">Word lid van MediaBiblio</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Gebruikersnaam</label>
            <input
              type="text"
              className="input"
              value={form.username}
              onChange={e => set('username', e.target.value)}
              placeholder="fotograaf_naam"
              required
              minLength={3}
            />
          </div>
          <div className="form-group">
            <label className="form-label">E-mailadres</label>
            <input
              type="email"
              className="input"
              value={form.email}
              onChange={e => set('email', e.target.value)}
              placeholder="jou@email.com"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Wachtwoord</label>
            <input
              type="password"
              className="input"
              value={form.password}
              onChange={e => set('password', e.target.value)}
              placeholder="Minimaal 6 tekens"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Wachtwoord bevestigen</label>
            <input
              type="password"
              className="input"
              value={form.confirm}
              onChange={e => set('confirm', e.target.value)}
              placeholder="Herhaal wachtwoord"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Bio <span className="muted">(optioneel)</span></label>
            <textarea
              className="input"
              rows={2}
              value={form.bio}
              onChange={e => set('bio', e.target.value)}
              placeholder="Vertel iets over jezelf..."
            />
          </div>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn-primary btn-full" disabled={loading}>
            {loading ? 'Account aanmaken...' : 'Account aanmaken'}
          </button>
        </form>

        <p className="auth-switch">
          Al een account? <Link to="/login">Log hier in</Link>
        </p>
      </div>
    </div>
  );
}
