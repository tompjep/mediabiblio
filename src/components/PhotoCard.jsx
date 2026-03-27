import { useState, useEffect } from 'react';
import { getPhotoBlobUrl } from '../utils/db';

export default function PhotoCard({ photo, onDelete, onCaptionUpdate, canEdit }) {
  const [url, setUrl] = useState(null);
  const [editing, setEditing] = useState(false);
  const [caption, setCaption] = useState(photo.caption || '');

  useEffect(() => {
    let objectUrl;
    getPhotoBlobUrl(photo.id).then(u => {
      objectUrl = u;
      setUrl(u);
    });
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [photo.id]);

  function handleSaveCaption() {
    onCaptionUpdate?.(photo.id, caption);
    setEditing(false);
  }

  return (
    <div className="photo-card">
      <div className="photo-card-img-wrapper">
        {url ? (
          <img src={url} alt={photo.name} className="photo-card-img" />
        ) : (
          <div className="photo-card-placeholder">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
        )}
        {canEdit && (
          <div className="photo-card-actions">
            <button
              className="photo-action-btn"
              onClick={() => setEditing(true)}
              title="Bijschrift bewerken"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </button>
            <button
              className="photo-action-btn danger"
              onClick={() => onDelete?.(photo.id)}
              title="Foto verwijderen"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14H6L5 6" />
                <path d="M10 11v6M14 11v6" />
                <path d="M9 6V4h6v2" />
              </svg>
            </button>
          </div>
        )}
      </div>
      <div className="photo-card-info">
        {editing ? (
          <div className="caption-edit">
            <input
              value={caption}
              onChange={e => setCaption(e.target.value)}
              className="input-sm"
              placeholder="Bijschrift..."
              autoFocus
              onKeyDown={e => { if (e.key === 'Enter') handleSaveCaption(); if (e.key === 'Escape') setEditing(false); }}
            />
            <button className="btn-primary btn-xs" onClick={handleSaveCaption}>Opslaan</button>
            <button className="btn-ghost btn-xs" onClick={() => setEditing(false)}>Annuleer</button>
          </div>
        ) : (
          <p className="photo-caption">{photo.caption || <span className="muted">Geen bijschrift</span>}</p>
        )}
        <p className="photo-meta">{photo.name}</p>
      </div>
    </div>
  );
}
