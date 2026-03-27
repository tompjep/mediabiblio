import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { getProjectById, getAlbumById, getUserById, getPhotos, getAlbums } from '../utils/storage';
import AlbumCover from '../components/AlbumCover';
import Modal from '../components/Modal';
import CollaboratorSearch from '../components/CollaboratorSearch';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    updateProject, deleteProject,
    addMemberToProject, removeMemberFromProject,
    addAlbumToProject, removeAlbumFromProject,
  } = useData();

  const [showMemberModal, setShowMemberModal] = useState(false);
  const [showAlbumModal, setShowAlbumModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [memberError, setMemberError] = useState('');
  const [editForm, setEditForm] = useState(null);

  const project = getProjectById(id);
  if (!project) {
    return (
      <div className="page">
        <div className="empty-state large">
          <h3>Project niet gevonden</h3>
          <Link to="/projects" className="btn-primary">Terug naar projecten</Link>
        </div>
      </div>
    );
  }

  const isOwner = project.ownerId === currentUser.id;
  const owner = getUserById(project.ownerId);
  const members = project.members.map(mid => getUserById(mid)).filter(Boolean);
  const allMembers = [owner, ...members].filter(Boolean);

  const projectAlbums = project.albumIds.map(aid => getAlbumById(aid)).filter(Boolean);

  // Albums the current user has access to but not yet in this project
  const allUserAlbums = getAlbums().filter(
    a => (a.ownerId === currentUser.id || a.collaborators.includes(currentUser.id))
      && !project.albumIds.includes(a.id)
  );

  function openEdit() {
    setEditForm({ name: project.name, description: project.description });
    setShowEditModal(true);
  }

  function handleEditSave(e) {
    e.preventDefault();
    updateProject(id, { name: editForm.name.trim(), description: editForm.description.trim() });
    setShowEditModal(false);
  }

  function handleAddMember(user) {
    const result = addMemberToProject(id, user.id);
    if (result.error) setMemberError(result.error);
    else setMemberError('');
  }

  function handleDeleteProject() {
    if (window.confirm('Weet je zeker dat je dit project wilt verwijderen?')) {
      deleteProject(id);
      navigate('/projects');
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/projects">Projecten</Link>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
            <span>{project.name}</span>
          </div>
          <h1 className="page-title">{project.name}</h1>
          {project.description && <p className="page-subtitle">{project.description}</p>}
        </div>
        <div className="header-actions">
          <button className="btn-secondary" onClick={() => setShowMemberModal(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" />
            </svg>
            Team ({allMembers.length})
          </button>
          {isOwner && (
            <>
              <button className="btn-ghost" onClick={openEdit}>Bewerken</button>
              <button className="btn-danger btn-sm" onClick={handleDeleteProject}>Verwijderen</button>
            </>
          )}
        </div>
      </div>

      {/* Team bar */}
      <div className="album-meta-bar">
        {allMembers.map(m => (
          <div key={m.id} className="meta-item">
            <img src={m.avatar} alt={m.username} className="avatar-xs" title={m.username} />
            <span>{m.username}</span>
            {m.id === project.ownerId && <span className="badge badge-xs">Eigenaar</span>}
          </div>
        ))}
      </div>

      {/* Albums section */}
      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Albums</h2>
          {isOwner && (
            <button className="btn-secondary btn-sm" onClick={() => setShowAlbumModal(true)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Album toevoegen
            </button>
          )}
        </div>

        {projectAlbums.length === 0 ? (
          <div className="empty-state">
            <p>Dit project heeft nog geen albums.{isOwner ? ' Voeg albums toe om te beginnen.' : ''}</p>
          </div>
        ) : (
          <div className="albums-grid">
            {projectAlbums.map(album => {
              const photoCount = getPhotos().filter(p => p.albumId === album.id).length;
              return (
                <div key={album.id} className="album-card">
                  <Link to={`/albums/${album.id}`} className="album-card-cover-link">
                    <div className="album-card-cover">
                      <AlbumCover coverPhotoId={album.coverPhotoId} />
                    </div>
                  </Link>
                  <div className="album-card-info">
                    <h3 className="album-card-title">
                      <Link to={`/albums/${album.id}`}>{album.name}</Link>
                    </h3>
                    <p className="album-card-meta">{photoCount} foto{photoCount !== 1 ? "'s" : ''}</p>
                    {isOwner && (
                      <button
                        className="btn-ghost btn-xs danger"
                        onClick={() => removeAlbumFromProject(id, album.id)}
                      >
                        Verwijderen uit project
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Members Modal */}
      {showMemberModal && (
        <Modal title="Team beheren" onClose={() => { setShowMemberModal(false); setMemberError(''); }}>
          <div className="collabs-list">
            {allMembers.map(m => (
              <div key={m.id} className="collab-item">
                <img src={m.avatar} alt={m.username} className="avatar-sm" />
                <div>
                  <strong>{m.username}</strong>
                  <p className="muted">{m.email}</p>
                </div>
                {m.id === project.ownerId
                  ? <span className="badge">Eigenaar</span>
                  : isOwner && (
                    <button
                      className="btn-ghost btn-sm danger"
                      onClick={() => removeMemberFromProject(id, m.id)}
                    >
                      Verwijderen
                    </button>
                  )
                }
              </div>
            ))}
          </div>

          {isOwner && (
            <>
              <hr className="divider" />
              <CollaboratorSearch
                label="Lid toevoegen"
                onAdd={handleAddMember}
                excludeIds={[project.ownerId, ...project.members]}
              />
              {memberError && <p className="form-error">{memberError}</p>}
            </>
          )}
        </Modal>
      )}

      {/* Add Album Modal */}
      {showAlbumModal && (
        <Modal title="Album toevoegen aan project" onClose={() => setShowAlbumModal(false)}>
          {allUserAlbums.length === 0 ? (
            <p className="muted">Geen beschikbare albums. Maak eerst een album aan.</p>
          ) : (
            <div className="album-picker">
              {allUserAlbums.map(album => {
                const photoCount = getPhotos().filter(p => p.albumId === album.id).length;
                return (
                  <button
                    key={album.id}
                    className="album-picker-item"
                    onClick={() => { addAlbumToProject(id, album.id); setShowAlbumModal(false); }}
                  >
                    <div className="album-picker-cover">
                      <AlbumCover coverPhotoId={album.coverPhotoId} />
                    </div>
                    <div>
                      <strong>{album.name}</strong>
                      <p className="muted">{photoCount} foto{photoCount !== 1 ? "'s" : ''}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </Modal>
      )}

      {/* Edit Modal */}
      {showEditModal && editForm && (
        <Modal title="Project bewerken" onClose={() => setShowEditModal(false)}>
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
