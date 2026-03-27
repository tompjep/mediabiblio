// localStorage helpers for metadata

export function getItem(key, fallback = null) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch {
    return fallback;
  }
}

export function setItem(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Users
export function getUsers() { return getItem('mp_users', []); }
export function setUsers(users) { setItem('mp_users', users); }

export function getUserById(id) {
  return getUsers().find(u => u.id === id) || null;
}

export function getUserByEmail(email) {
  return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}

export function getUserByUsername(username) {
  return getUsers().find(u => u.username.toLowerCase() === username.toLowerCase()) || null;
}

// Albums
export function getAlbums() { return getItem('mp_albums', []); }
export function setAlbums(albums) { setItem('mp_albums', albums); }

export function getAlbumById(id) {
  return getAlbums().find(a => a.id === id) || null;
}

// Photos metadata
export function getPhotos() { return getItem('mp_photos', []); }
export function setPhotos(photos) { setItem('mp_photos', photos); }

export function getPhotosByAlbum(albumId) {
  return getPhotos().filter(p => p.albumId === albumId);
}

// Projects
export function getProjects() { return getItem('mp_projects', []); }
export function setProjects(projects) { setItem('mp_projects', projects); }

export function getProjectById(id) {
  return getProjects().find(p => p.id === id) || null;
}
