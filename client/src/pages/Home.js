import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import api from '../utils/api';
import styles from './Home.module.css';

const MOODS = [
  { id: 'happy',     label: 'Happy',     emoji: '😊', bg: 'linear-gradient(135deg,#f7971e,#ffd200)' },
  { id: 'sad',       label: 'Sad',       emoji: '😢', bg: 'linear-gradient(135deg,#2c3e7a,#4a6fa5)' },
  { id: 'energetic', label: 'Energetic', emoji: '⚡', bg: 'linear-gradient(135deg,#f7535a,#f0890a)' },
  { id: 'chill',     label: 'Chill',     emoji: '🌊', bg: 'linear-gradient(135deg,#11998e,#38ef7d)' },
  { id: 'romantic',  label: 'Romantic',  emoji: '💕', bg: 'linear-gradient(135deg,#c94b8a,#f06292)' },
  { id: 'angry',     label: 'Angry',     emoji: '🔥', bg: 'linear-gradient(135deg,#7b0000,#e53935)' },
  { id: 'focus',     label: 'Focus',     emoji: '🧠', bg: 'linear-gradient(135deg,#373b44,#4286f4)' },
  { id: 'party',     label: 'Party',     emoji: '🎉', bg: 'linear-gradient(135deg,#7f00ff,#e100ff)' },
  { id: 'ankit Special', label: 'Ankit Special',     emoji: '💀', bg: 'linear-gradient(135deg,#7f00ff,#e100ff)' },
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { playSong } = usePlayer();
  const [moodStats, setMoodStats] = useState([]);
  const [recentSongs, setRecentSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/moods/stats'),
      api.get('/songs'),
    ]).then(([ms, ss]) => {
      setMoodStats(ms.data);
      setRecentSongs(ss.data.slice(0, 6));
    }).finally(() => setLoading(false));
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  if (loading) return <div className={styles.loading}><div className="spinner" /></div>;

  return (
    <div className={styles.page}>
      {/* Hero */}
      <div className={styles.hero}>
        <div className={styles.heroNoise} />
        <div className={styles.heroContent}>
          <div className={styles.heroLabel}>Welcome back</div>
          <div className={styles.heroTitle}>{greeting}, {user?.username} 👋</div>
          <div className={styles.heroSub}>What's your mood today?</div>
        </div>
      </div>

      {/* Mood Grid */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Browse by Mood</h2>
        </div>
        <div className={styles.moodGrid}>
          {MOODS.map(m => {
            const stat = moodStats.find(s => s.id === m.id);
            return (
              <div
                key={m.id}
                className={styles.moodCard}
                style={{ background: m.bg }}
                onClick={() => navigate(`/mood/${m.id}`)}
              >
                <div className={styles.moodEmoji}>{m.emoji}</div>
                <div className={styles.moodLabel}>{m.label}</div>
                <div className={styles.moodCount}>{stat?.count || 0} songs</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Songs */}
      {recentSongs.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Recently Added</h2>
            <button className={styles.seeAll} onClick={() => navigate('/library')}>See all</button>
          </div>
          <div className={styles.songCards}>
            {recentSongs.map((song, i) => (
              <div key={song._id} className={styles.songCard} onClick={() => playSong(i, recentSongs)}>
                <div className={styles.songCardThumb}>🎵</div>
                <div className={styles.cardPlayBtn}>
                  <svg viewBox="0 0 24 24" fill="black" width="18" height="18"><path d="M5 3l14 9-14 9V3z"/></svg>
                </div>
                <div className={styles.songCardTitle}>{song.title}</div>
                <div className={styles.songCardArtist}>{song.artist}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {recentSongs.length === 0 && (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>🎵</div>
          <div className={styles.emptyTitle}>Your library is empty</div>
          <div className={styles.emptyDesc}>Go to Your Library to upload songs</div>
          <button className={styles.emptyBtn} onClick={() => navigate('/library')}>Upload Songs</button>
        </div>
      )}
    </div>
  );
}
