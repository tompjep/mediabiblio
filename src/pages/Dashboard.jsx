import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { getPhotos, getAlbums } from '../utils/storage';
import AlbumCover from '../components/AlbumCover';

export default function Dashboard() {
  const { currentUser } = useAuth();
  const { getAlbumsForUser, getProjectsForUser } = useData();

  const myAlbums = getAlbumsForUser(currentUser.id);
  const myProjects = getProjectsForUser(currentUser.id);
  const allPhotos = getPhotos();
  const myPhotoCount = allPhotos.filter(p => p.uploadedBy === currentUser.id).length;

  const recentAlbums = [...myAlbums]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Hallo, {currentUser.username}</h1>
          <p className="page-subtitle">Welkom terug op je fotografie-werkruimte</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
          <div className="stat-info">
            <p className="stat-value">{myPhotoCount}</p>
            <p className="stat-label">Foto&rsquo;s geüpload</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <div className="stat-info">
            <p className="stat-value">{myAlbums.length}</p>
            <p className="stat-label">Albums</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div className="stat-info">
            <p className="stat-value">{myProjects.length}</p>
            <p className="stat-label">Projecten</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <line x1="19" y1="8" x2="19" y2="14" />
              <line x1="22" y1="11" x2="16" y2="11" />
            </svg>
          </div>
          <div className="stat-info">
            <p className="stat-value">
              {myAlbums.reduce((acc, a) => acc + a.collaborators.length, 0)}
            </p>
            <p className="stat-label">Medewerkers</p>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Recente Albums</h2>
          <Link to="/albums" className="btn-ghost btn-sm">Alle albums</Link>
        </div>

        {recentAlbums.length === 0 ? (
          <div className="empty-state">
            <p>Je hebt nog geen albums. <Link to="/albums">Maak je eerste album aan.</Link></p>
          </div>
        ) : (
          <div className="albums-grid">
            {recentAlbums.map(album => {
              const photoCount = getPhotos().filter(p => p.albumId === album.id).length;
              const isOwner = album.ownerId === currentUser.id;
              return (
                <Link key={album.id} to={`/albums/${album.id}`} className="album-card">
                  <div className="album-card-cover">
                    <AlbumCover coverPhotoId={album.coverPhotoId} />
                    {!isOwner && (
                      <span className="badge collab-badge">Medewerker</span>
                    )}
                  </div>
                  <div className="album-card-info">
                    <h3 className="album-card-title">{album.name}</h3>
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
      </section>

      {myProjects.length > 0 && (
        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Actieve Projecten</h2>
            <Link to="/projects" className="btn-ghost btn-sm">Alle projecten</Link>
          </div>
          <div className="projects-list">
            {myProjects.slice(0, 3).map(project => (
              <Link key={project.id} to={`/projects/${project.id}`} className="project-row">
                <div>
                  <h3 className="project-row-title">{project.name}</h3>
                  <p className="muted">{project.description || 'Geen beschrijving'}</p>
                </div>
                <div className="project-row-meta">
                  <span>{project.albumIds.length} album{project.albumIds.length !== 1 ? 's' : ''}</span>
                  <span>{project.members.length + 1} lid{project.members.length !== 0 ? 'en' : ''}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
