import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { getPhotos } from '../utils/storage';
import AlbumCover from '../components/AlbumCover';
import Modal from '../components/Modal';

export default function Albums() {
  const { currentUser } = useAuth();
  const { createAlbum, deleteAlbum, getAlbumsForUser } = useData();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');

  const albums = getAlbumsForUser(currentUser.id);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  function handleCreate(e) {
    e.preventDefault();
    if (!form.name.trim()) { setError('Naam is verplicht.'); return; }
    createAlbum({ name: form.name.trim(), description: form.description.trim(), ownerId: currentUser.id });
    setForm({ name: '', description: '' });
    setError('');
    setShowModal(false);
  }

  function handleDelete(e, albumId) {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm('Weet je zeker dat je dit album wilt verwijderen? Alle foto\'s worden ook verwijderd.')) {
      deleteAlbum(albumId);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Albums</h1>
          <p className="page-subtitle">{albums.length} album{albums.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Nieuw album
        </button>
      </div>

      {albums.length === 0 ? (
        <div className="empty-state large">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          </svg>
          <h3>Geen albums</h3>
          <p>Maak je eerste album aan om foto&rsquo;s te organiseren.</p>
          <button className="btn-primary" onClick={() => setShowModal(true)}>Maak album aan</button>
        </div>
      ) : (
        <div className="albums-grid">
          {albums.map(album => {
            const photoCount = getPhotos().filter(p => p.albumId === album.id).length;
            const isOwner = album.ownerId === currentUser.id;
            return (
              <Link key={album.id} to={`/albums/${album.id}`} className="album-card">
                <div className="album-card-cover">
                  <AlbumCover coverPhotoId={album.coverPhotoId} />
                  {!isOwner && <span className="badge collab-badge">Medewerker</span>}
                  {isOwner && (
                    <button
                      className="album-delete-btn"
                      onClick={e => handleDelete(e, album.id)}
                      title="Album verwijderen"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14H6L5 6" />
                        <path d="M9 6V4h6v2" />
                      </svg>
                    </button>
                  )}
                </div>
                <div className="album-card-info">
                  <h3 className="album-card-title">{album.name}</h3>
                  {album.description && <p className="album-card-desc">{album.description}</p>}
                  <p className="album-card-meta">
                    {photoCount} foto{photoCount !== 1 ? "'s" : ''}
                    {album.collaborators.length > 0 && ` · ${album.collaborators.length} medewerker${album.collaborators.length !== 1 ? 's' : ''}`}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal title="Nieuw album aanmaken" onClose={() => { setShowModal(false); setError(''); }}>
          <form onSubmit={handleCreate} className="modal-form">
            <div className="form-group">
              <label className="form-label">Naam *</label>
              <input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Album naam" autoFocus required />
            </div>
            <div className="form-group">
              <label className="form-label">Beschrijving</label>
              <textarea className="input" rows={3} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Optionele beschrijving..." />
            </div>
            {error && <p className="form-error">{error}</p>}
            <div className="modal-actions">
              <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>Annuleer</button>
              <button type="submit" className="btn-primary">Aanmaken</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
