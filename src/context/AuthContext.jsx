import { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { getUsers, setUsers, getUserByEmail, getUserByUsername, getItem, setItem } from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = getItem('mp_current_user');
    if (userId) {
      const users = getUsers();
      const user = users.find(u => u.id === userId);
      if (user) setCurrentUser(user);
    }
    setLoading(false);
  }, []);

  function register({ username, email, password, bio = '' }) {
    if (getUserByEmail(email)) return { error: 'E-mailadres is al in gebruik.' };
    if (getUserByUsername(username)) return { error: 'Gebruikersnaam is al in gebruik.' };

    const newUser = {
      id: uuidv4(),
      username,
      email,
      password, // In production: never store plain passwords
      bio,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(username)}`,
      createdAt: new Date().toISOString(),
    };

    const users = getUsers();
    users.push(newUser);
    setUsers(users);
    setItem('mp_current_user', newUser.id);
    setCurrentUser(newUser);
    return { user: newUser };
  }

  function login({ email, password }) {
    const user = getUserByEmail(email);
    if (!user) return { error: 'Geen account gevonden met dit e-mailadres.' };
    if (user.password !== password) return { error: 'Ongeldig wachtwoord.' };

    setItem('mp_current_user', user.id);
    setCurrentUser(user);
    return { user };
  }

  function logout() {
    localStorage.removeItem('mp_current_user');
    setCurrentUser(null);
  }

  function updateProfile({ username, bio, avatar }) {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === currentUser.id);
    if (idx === -1) return { error: 'Gebruiker niet gevonden.' };

    if (username !== currentUser.username && getUserByUsername(username)) {
      return { error: 'Gebruikersnaam is al in gebruik.' };
    }

    const updated = { ...users[idx], username, bio, avatar };
    users[idx] = updated;
    setUsers(users);
    setCurrentUser(updated);
    return { user: updated };
  }

  return (
    <AuthContext.Provider value={{ currentUser, loading, register, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
