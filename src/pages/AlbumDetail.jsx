import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { getAlbumById, getUserById } from '../utils/storage';
import DropZone from '../components/DropZone';
import PhotoCard from '../components/PhotoCard';
import Modal from '../components/Modal';
import CollaboratorSearch from '../components/CollaboratorSearch';

export default function AlbumDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    uploadPhoto, deletePhoto, updatePhotoCaption, getPhotosForAlbum,
    updateAlbum, deleteAlbum, addCollaboratorToAlbum, removeCollaboratorFromAlbum,
  } = useData();

  const [uploading, setUploading] = useState(false);
  const [showCollabModal, setShowCollabModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [collabError, setCollabError] = useState('');
  const [editForm, setEditForm] = useState(null);

  const album = getAlbumById(id);
  if (!album) {
    return (
      <div className="page">
        <div className="empty-state large">
          <h3>Album niet gevonden</h3>
          <Link to="/albums" className="btn-primary">Terug naar albums</Link>
        </div>
      </div>
    );
  }

  const isOwner = album.ownerId === currentUser.id;
  const canEdit = isOwner || album.collaborators.includes(currentUser.id);
  const photos = getPhotosForAlbum(id);
  const owner = getUserById(album.ownerId);
  const collaborators = album.collaborators.map(cid => getUserById(cid)).filter(Boolean);

  async function handleFiles(files) {
    setUploading(true);
    for (const file of files) {
      await uploadPhoto({ albumId: id, file, uploadedBy: currentUser.id });
    }
    setUploading(false);
  }

  function openEdit() {
    setEditForm({ name: album.name, description: album.description });
    setShowEditModal(true);
  }

  function handleEditSave(e) {
    e.preventDefault();
    updateAlbum(id, { name: editForm.name.trim(), description: editForm.description.trim() });
    setShowEditModal(false);
  }

  function handleAddCollaborator(user) {
    const result = addCollaboratorToAlbum(id, user.id);
    if (result.error) setCollabError(result.error);
    else setCollabError('');
  }

  function handleDeleteAlbum() {
    if (window.confirm('Weet je zeker dat je dit album wilt verwijderen?')) {
      deleteAlbum(id);
      navigate('/albums');
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/albums">Albums</Link>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
            <span>{album.name}</span>
          </div>
          <h1 className="page-title">{album.name}</h1>
          {album.description && <p className="page-subtitle">{album.description}</p>}
        </div>
        <div className="header-actions">
          {canEdit && (
            <button className="btn-secondary" onClick={() => setShowCollabModal(true)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" />
              </svg>
              Medewerkers
            </button>
          )}
          {isOwner && (
            <>
              <button className="btn-ghost" onClick={openEdit}>Bewerken</button>
              <button className="btn-danger btn-sm" onClick={handleDeleteAlbum}>Verwijderen</button>
            </>
          )}
        </div>
      </div>

      <div className="album-meta-bar">
        <div className="meta-item">
          <img src={owner?.avatar} alt={owner?.username} className="avatar-xs" />
          <span>{owner?.username}</span>
        </div>
        {collaborators.length > 0 && (
          <div className="meta-item">
            <div className="avatar-stack">
              {collaborators.slice(0, 4).map(c => (
                <img key={c.id} src={c.avatar} alt={c.username} className="avatar-xs stacked" title={c.username} />
              ))}
            </div>
            <span>{collaborators.length} medewerker{collaborators.length !== 1 ? 's' : ''}</span>
          </div>
        )}
        <div className="meta-item">
          <span className="muted">{photos.length} foto{photos.length !== 1 ? "'s" : ''}</span>
        </div>
      </div>

      {canEdit && (
        <div className="upload-section">
          <DropZone onFiles={handleFiles} uploading={uploading} />
        </div>
      )}

      {photos.length === 0 ? (
        <div className="empty-state">
          <p>Dit album bevat nog geen foto&rsquo;s.{canEdit ? ' Sleep foto\'s hierboven om te beginnen.' : ''}</p>
        </div>
      ) : (
        <div className="photos-grid">
          {photos.map(photo => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              canEdit={canEdit}
              onDelete={deletePhoto}
              onCaptionUpdate={updatePhotoCaption}
            />
          ))}
        </div>
      )}

      {/* Collaborators Modal */}
      {showCollabModal && (
        <Modal title="Medewerkers beheren" onClose={() => { setShowCollabModal(false); setCollabError(''); }}>
          <div className="collabs-list">
            <h4 className="collabs-section-title">Eigenaar</h4>
            <div className="collab-item">
              <img src={owner?.avatar} alt={owner?.username} className="avatar-sm" />
              <div>
                <strong>{owner?.username}</strong>
                <p className="muted">{owner?.email}</p>
              </div>
              <span className="badge">Eigenaar</span>
            </div>

            {collaborators.length > 0 && (
              <>
                <h4 className="collabs-section-title">Medewerkers</h4>
                {collaborators.map(c => (
                  <div key={c.id} className="collab-item">
                    <img src={c.avatar} alt={c.username} className="avatar-sm" />
                    <div>
                      <strong>{c.username}</strong>
                      <p className="muted">{c.email}</p>
                    </div>
                    {isOwner && (
                      <button
                        className="btn-ghost btn-sm danger"
                        onClick={() => removeCollaboratorFromAlbum(id, c.id)}
                      >
                        Verwijderen
                      </button>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>

          {isOwner && (
            <>
              <hr className="divider" />
              <CollaboratorSearch
                onAdd={handleAddCollaborator}
                excludeIds={[currentUser.id, ...album.collaborators]}
              />
              {collabError && <p className="form-error">{collabError}</p>}
            </>
          )}
        </Modal>
      )}

      {/* Edit Modal */}
      {showEditModal && editForm && (
        <Modal title="Album bewerken" onClose={() => setShowEditModal(false)}>
          <form onSubmit={handleEditSave} className="modal-form">
            <div className="form-group">
              <label className="form-label">Naam</label>
              <input
                className="input"
                value={editForm.name}
                onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Beschrijving</label>
              <textarea
                className="input"
                rows={3}
                value={editForm.description}
                onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
              />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn-ghost" onClick={() => setShowEditModal(false)}>Annuleer</button>
              <button type="submit" className="btn-primary">Opslaan</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
