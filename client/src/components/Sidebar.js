import { NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import styles from './Sidebar.module.css';

const MOODS = [
  { id: 'happy', emoji: '😊', label: 'Happy' },
  { id: 'sad', emoji: '😢', label: 'Sad' },
  { id: 'energetic', emoji: '⚡', label: 'Energetic' },
  { id: 'chill', emoji: '🌊', label: 'Chill' },
  { id: 'romantic', emoji: '💕', label: 'Romantic' },
  { id: 'angry', emoji: '🔥', label: 'Angry' },
  { id: 'focus', emoji: '🧠', label: 'Focus' },
  { id: 'party', emoji: '🎉', label: 'Party' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [playlists, setPlaylists] = useState([]);

  useEffect(() => {
    api.get('/playlists').then(r => setPlaylists(r.data)).catch(() => {});
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <span className={styles.logoIcon}>🎵</span>
        <span className={styles.logoText}>Moodify</span>
      </div>

      <div className={styles.navSection}>
        <NavLink to="/" end className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
          <HomeIcon /> Home
        </NavLink>
        <NavLink to="/library" className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
          <LibIcon /> Library
        </NavLink>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>Browse by Mood</div>
        {MOODS.map(m => (
          <NavLink
            key={m.id}
            to={`/mood/${m.id}`}
            className={({ isActive }) => `${styles.moodItem} ${isActive ? styles.active : ''}`}
          >
            <span className={styles.moodEmoji}>{m.emoji}</span>
            <span>{m.label}</span>
          </NavLink>
        ))}
      </div>

      {playlists.length > 0 && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Playlists</div>
          {playlists.map(p => (
            <NavLink
              key={p._id}
              to={`/playlist/${p._id}`}
              className={({ isActive }) => `${styles.playlistItem} ${isActive ? styles.active : ''}`}
            >
              <span>{p.emoji}</span>
              <span className={styles.playlistName}>{p.name}</span>
            </NavLink>
          ))}
        </div>
      )}

      <div className={styles.userArea}>
        <div className={styles.avatar}>{user?.username?.[0]?.toUpperCase()}</div>
        <div className={styles.userInfo}>
          <span className={styles.username}>{user?.username}</span>
          {user?.isAdmin && <span className={styles.adminBadge}>👑 Admin</span>}
        </div>
        <button className={styles.logoutBtn} onClick={handleLogout}>
  <LogoutIcon /> Logout
</button>
      </div>
    </aside>
  );
}

const HomeIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
    <path d="M12.5 3.247a1 1 0 0 0-1 0L4 7.577V20h4.5v-6a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v6H20V7.577l-7.5-4.33zm-2-1.732a3 3 0 0 1 3 0l7.5 4.33a2 2 0 0 1 1 1.732V21a1 1 0 0 1-1 1H14a1 1 0 0 1-1-1v-6h-2v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7.577a2 2 0 0 1 1-1.732l7.5-4.33z"/>
  </svg>
);
const LibIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
    <path d="M3 22a1 1 0 0 1-1-1V3a1 1 0 0 1 2 0v18a1 1 0 0 1-1 1zM15.5 2.134A1 1 0 0 0 14 3v18a1 1 0 0 0 1.5.866l7-4a1 1 0 0 0 0-1.732l-7-4zM7 3a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h4.5a1 1 0 0 0 0-2H8V4a1 1 0 0 0-1-1z"/>
  </svg>
);
const LogoutIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
    <path d="M5 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7a1 1 0 1 0 0-2H5V5h7a1 1 0 1 0 0-2H5zm11.293 5.293a1 1 0 0 1 1.414 0l3 3a1 1 0 0 1 0 1.414l-3 3a1 1 0 0 1-1.414-1.414L17.586 13H10a1 1 0 1 1 0-2h7.586l-1.293-1.293a1 1 0 0 1 0-1.414z"/>
  </svg>
);