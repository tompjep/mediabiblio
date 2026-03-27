import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <NavLink to="/dashboard" className="navbar-brand">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        MediaBiblio
      </NavLink>

      <div className="navbar-links">
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          Dashboard
        </NavLink>
        <NavLink to="/albums" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          Albums
        </NavLink>
        <NavLink to="/projects" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          Projecten
        </NavLink>
      </div>

      <div className="navbar-user">
        <NavLink to="/profile" className="user-avatar-btn">
          <img src={currentUser?.avatar} alt={currentUser?.username} className="avatar-sm" />
          <span>{currentUser?.username}</span>
        </NavLink>
        <button onClick={handleLogout} className="btn-ghost btn-sm">
          Uitloggen
        </button>
      </div>
    </nav>
  );
}
