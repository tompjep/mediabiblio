import { createContext, useContext, useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  getAlbums, setAlbums, getPhotos, setPhotos, getProjects, setProjects,
  getUsers, getUserById,
} from '../utils/storage';
import { savePhotoBlob, deletePhotoBlob } from '../utils/db';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [, forceUpdate] = useState(0);
  const refresh = useCallback(() => forceUpdate(n => n + 1), []);

  // ── Albums ──────────────────────────────────────────────────────────────────

  function createAlbum({ name, description = '', ownerId }) {
    const album = {
      id: uuidv4(),
      name,
      description,
      ownerId,
      collaborators: [],
      coverPhotoId: null,
      createdAt: new Date().toISOString(),
    };
    const albums = getAlbums();
    albums.push(album);
    setAlbums(albums);
    refresh();
    return album;
  }

  function updateAlbum(id, changes) {
    const albums = getAlbums();
    const idx = albums.findIndex(a => a.id === id);
    if (idx === -1) return null;
    albums[idx] = { ...albums[idx], ...changes };
    setAlbums(albums);
    refresh();
    return albums[idx];
  }

  function deleteAlbum(id) {
    const albums = getAlbums().filter(a => a.id !== id);
    setAlbums(albums);

    // Remove photos belonging to this album
    const photos = getPhotos().filter(p => p.albumId === id);
    photos.forEach(p => deletePhotoBlob(p.id));
    setPhotos(getPhotos().filter(p => p.albumId !== id));

    // Remove from projects
    const projects = getProjects().map(proj => ({
      ...proj,
      albumIds: proj.albumIds.filter(aid => aid !== id),
    }));
    setProjects(projects);

    refresh();
  }

  function getAlbumsForUser(userId) {
    return getAlbums().filter(
      a => a.ownerId === userId || a.collaborators.includes(userId)
    );
  }

  function addCollaboratorToAlbum(albumId, collaboratorId) {
    const albums = getAlbums();
    const idx = albums.findIndex(a => a.id === albumId);
    if (idx === -1) return { error: 'Album niet gevonden.' };
    if (albums[idx].collaborators.includes(collaboratorId)) {
      return { error: 'Gebruiker is al een medewerker.' };
    }
    albums[idx].collaborators.push(collaboratorId);
    setAlbums(albums);
    refresh();
    return { album: albums[idx] };
  }

  function removeCollaboratorFromAlbum(albumId, collaboratorId) {
    const albums = getAlbums();
    const idx = albums.findIndex(a => a.id === albumId);
    if (idx === -1) return;
    albums[idx].collaborators = albums[idx].collaborators.filter(c => c !== collaboratorId);
    setAlbums(albums);
    refresh();
  }

  // ── Photos ──────────────────────────────────────────────────────────────────

  async function uploadPhoto({ albumId, file, uploadedBy, caption = '' }) {
    const photo = {
      id: uuidv4(),
      albumId,
      name: file.name,
      caption,
      uploadedBy,
      size: file.size,
      type: file.type,
      createdAt: new Date().toISOString(),
    };

    await savePhotoBlob(photo.id, file);

    const photos = getPhotos();
    photos.push(photo);
    setPhotos(photos);

    // Set as cover if first photo
    const album = getAlbums().find(a => a.id === albumId);
    if (album && !album.coverPhotoId) {
      updateAlbum(albumId, { coverPhotoId: photo.id });
    }

    refresh();
    return photo;
  }

  async function deletePhoto(photoId) {
    await deletePhotoBlob(photoId);
    const photos = getPhotos().filter(p => p.id !== photoId);
    setPhotos(photos);

    // Update album cover if needed
    const albums = getAlbums();
    for (const album of albums) {
      if (album.coverPhotoId === photoId) {
        const remaining = photos.filter(p => p.albumId === album.id);
        updateAlbum(album.id, { coverPhotoId: remaining[0]?.id || null });
      }
    }
    refresh();
  }

  function updatePhotoCaption(photoId, caption) {
    const photos = getPhotos();
    const idx = photos.findIndex(p => p.id === photoId);
    if (idx !== -1) {
      photos[idx] = { ...photos[idx], caption };
      setPhotos(photos);
      refresh();
    }
  }

  function getPhotosForAlbum(albumId) {
    return getPhotos().filter(p => p.albumId === albumId);
  }

  // ── Projects ────────────────────────────────────────────────────────────────

  function createProject({ name, description = '', ownerId }) {
    const project = {
      id: uuidv4(),
      name,
      description,
      ownerId,
      members: [],
      albumIds: [],
      createdAt: new Date().toISOString(),
    };
    const projects = getProjects();
    projects.push(project);
    setProjects(projects);
    refresh();
    return project;
  }

  function updateProject(id, changes) {
    const projects = getProjects();
    const idx = projects.findIndex(p => p.id === id);
    if (idx === -1) return null;
    projects[idx] = { ...projects[idx], ...changes };
    setProjects(projects);
    refresh();
    return projects[idx];
  }

  function deleteProject(id) {
    setProjects(getProjects().filter(p => p.id !== id));
    refresh();
  }

  function getProjectsForUser(userId) {
    return getProjects().filter(
      p => p.ownerId === userId || p.members.includes(userId)
    );
  }

  function addMemberToProject(projectId, memberId) {
    const projects = getProjects();
    const idx = projects.findIndex(p => p.id === projectId);
    if (idx === -1) return { error: 'Project niet gevonden.' };
    if (projects[idx].members.includes(memberId)) return { error: 'Gebruiker is al lid.' };
    projects[idx].members.push(memberId);
    setProjects(projects);
    refresh();
    return { project: projects[idx] };
  }

  function removeMemberFromProject(projectId, memberId) {
    const projects = getProjects();
    const idx = projects.findIndex(p => p.id === projectId);
    if (idx === -1) return;
    projects[idx].members = projects[idx].members.filter(m => m !== memberId);
    setProjects(projects);
    refresh();
  }

  function addAlbumToProject(projectId, albumId) {
    const projects = getProjects();
    const idx = projects.findIndex(p => p.id === projectId);
    if (idx === -1) return { error: 'Project niet gevonden.' };
    if (projects[idx].albumIds.includes(albumId)) return { error: 'Album al toegevoegd.' };
    projects[idx].albumIds.push(albumId);
    setProjects(projects);
    refresh();
    return { project: projects[idx] };
  }

  function removeAlbumFromProject(projectId, albumId) {
    const projects = getProjects();
    const idx = projects.findIndex(p => p.id === projectId);
    if (idx === -1) return;
    projects[idx].albumIds = projects[idx].albumIds.filter(a => a !== albumId);
    setProjects(projects);
    refresh();
  }

  return (
    <DataContext.Provider value={{
      // Albums
      createAlbum, updateAlbum, deleteAlbum, getAlbumsForUser,
      addCollaboratorToAlbum, removeCollaboratorFromAlbum,
      // Photos
      uploadPhoto, deletePhoto, updatePhotoCaption, getPhotosForAlbum,
      // Projects
      createProject, updateProject, deleteProject, getProjectsForUser,
      addMemberToProject, removeMemberFromProject,
      addAlbumToProject, removeAlbumFromProject,
      // Raw getters
      getAllUsers: getUsers,
      getUserById,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}
