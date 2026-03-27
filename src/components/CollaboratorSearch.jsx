import { useState } from 'react';
import { getUserByUsername } from '../utils/storage';

export default function CollaboratorSearch({ onAdd, excludeIds = [], label = 'Fotograaf toevoegen' }) {
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [found, setFound] = useState(null);

  function handleSearch() {
    setError('');
    setFound(null);
    if (!query.trim()) return;
    const user = getUserByUsername(query.trim());
    if (!user) { setError('Gebruiker niet gevonden.'); return; }
    if (excludeIds.includes(user.id)) { setError('Deze gebruiker is al toegevoegd.'); return; }
    setFound(user);
  }

  function handleAdd() {
    if (!found) return;
    onAdd(found);
    setFound(null);
    setQuery('');
    setError('');
  }

  return (
    <div className="collaborator-search">
      <label className="form-label">{label}</label>
      <div className="search-row">
        <input
          className="input"
          placeholder="Zoek op gebruikersnaam..."
          value={query}
          onChange={e => { setQuery(e.target.value); setFound(null); setError(''); }}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
        />
        <button className="btn-secondary" onClick={handleSearch}>Zoeken</button>
      </div>
      {error && <p className="form-error">{error}</p>}
      {found && (
        <div className="found-user">
          <img src={found.avatar} alt={found.username} className="avatar-sm" />
          <div>
            <strong>{found.username}</strong>
            <p className="muted">{found.email}</p>
          </div>
          <button className="btn-primary btn-sm" onClick={handleAdd}>Toevoegen</button>
        </div>
      )}
    </div>
  );
}
