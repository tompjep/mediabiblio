import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { getUserById } from '../utils/storage';
import Modal from '../components/Modal';

export default function Projects() {
  const { currentUser } = useAuth();
  const { createProject, deleteProject, getProjectsForUser } = useData();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');

  const projects = getProjectsForUser(currentUser.id);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  function handleCreate(e) {
    e.preventDefault();
    if (!form.name.trim()) { setError('Naam is verplicht.'); return; }
    createProject({ name: form.name.trim(), description: form.description.trim(), ownerId: currentUser.id });
    setForm({ name: '', description: '' });
    setError('');
    setShowModal(false);
  }

  function handleDelete(e, projectId) {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm('Weet je zeker dat je dit project wilt verwijderen?')) {
      deleteProject(projectId);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Projecten</h1>
          <p className="page-subtitle">Samenwerken met andere fotografen</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Nieuw project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state large">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <h3>Geen projecten</h3>
          <p>Maak een project aan om samen te werken met andere fotografen.</p>
          <button className="btn-primary" onClick={() => setShowModal(true)}>Maak project aan</button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map(project => {
            const isOwner = project.ownerId === currentUser.id;
            const owner = getUserById(project.ownerId);
            const memberCount = project.members.length + 1;
            return (
              <Link key={project.id} to={`/projects/${project.id}`} className="project-card">
                <div className="project-card-header">
                  <div className="project-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  </div>
                  {!isOwner && <span className="badge collab-badge">Lid</span>}
                  {isOwner && (
                    <button
                      className="album-delete-btn"
                      onClick={e => handleDelete(e, project.id)}
                      title="Project verwijderen"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14H6L5 6" />
                        <path d="M9 6V4h6v2" />
                      </svg>
                    </button>
                  )}
                </div>
                <h3 className="project-card-title">{project.name}</h3>
                {project.description && (
                  <p className="project-card-desc">{project.description}</p>
                )}
                <div className="project-card-footer">
                  <div className="meta-item">
                    <img src={owner?.avatar} alt={owner?.username} className="avatar-xs" />
                    <span className="muted">{owner?.username}</span>
                  </div>
                  <div className="project-stats">
                    <span>{project.albumIds.length} album{project.albumIds.length !== 1 ? 's' : ''}</span>
                    <span>{memberCount} lid{memberCount !== 1 ? 'en' : ''}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal title="Nieuw project aanmaken" onClose={() => { setShowModal(false); setError(''); }}>
          <form onSubmit={handleCreate} className="modal-form">
            <div className="form-group">
              <label className="form-label">Naam *</label>
              <input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Project naam" autoFocus required />
            </div>
            <div className="form-group">
              <label className="form-label">Beschrijving</label>
              <textarea className="input" rows={3} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Waar gaat dit project over?" />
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
