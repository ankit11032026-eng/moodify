import { useState } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import styles from './SongRow.module.css';

const MOODS = [
  { id: 'happy', emoji: '😊', label: 'Happy', color: '#f7971e' },
  { id: 'sad', emoji: '😢', label: 'Sad', color: '#4a6fa5' },
  { id: 'energetic', emoji: '⚡', label: 'Energetic', color: '#f7535a' },
  { id: 'chill', emoji: '🌊', label: 'Chill', color: '#11998e' },
  { id: 'romantic', emoji: '💕', label: 'Romantic', color: '#c94b8a' },
  { id: 'angry', emoji: '🔥', label: 'Angry', color: '#e53935' },
  { id: 'focus', emoji: '🧠', label: 'Focus', color: '#4286f4' },
  { id: 'party', emoji: '🎉', label: 'Party', color: '#7f00ff' },
];

const fmt = (s) => {
  if (!s || isNaN(s)) return '0:00';
  return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
};

export default function SongRow({ song, index, allSongs, onMoodChange }) {
  const { playSong, currentSong, isPlaying } = usePlayer();
  const { user } = useAuth();
  const [showMoodPicker, setShowMoodPicker] = useState(false);
  const isActive = currentSong?._id === song._id;
  const mood = MOODS.find(m => m.id === song.mood);

  const handlePlay = () => {
    const idx = allSongs.findIndex(s => s._id === song._id);
    playSong(idx, allSongs);
  };

  const assignMood = async (moodId) => {
    try {
      await api.patch(`/songs/${song._id}/mood`, { mood: moodId });
      setShowMoodPicker(false);
      toast.success(`Tagged as ${MOODS.find(m => m.id === moodId)?.label}`);
      onMoodChange?.();
    } catch {
      toast.error('Failed to assign mood');
    }
  };

  const removeMood = async () => {
    try {
      await api.patch(`/songs/${song._id}/mood`, { mood: null });
      setShowMoodPicker(false);
      toast.success('Mood removed');
      onMoodChange?.();
    } catch {
      toast.error('Failed to remove mood');
    }
  };

  return (
    <div className={`${styles.row} ${isActive ? styles.active : ''}`}>
      <span className={styles.num}>
        {isActive && isPlaying ? <span className={styles.bars}>♫</span> : index + 1}
      </span>
      <button className={styles.playBtn} onClick={handlePlay}>
        <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><path d="M5 3l14 9-14 9V3z"/></svg>
      </button>
      <div className={styles.thumb}>🎵</div>
      <div className={styles.info}>
        <div className={styles.title}>{song.title}</div>
        <div className={styles.artist}>{song.artist}</div>
      </div>
      {mood && (
        <span className={styles.moodTag} style={{ background: mood.color + '33', color: mood.color }}>
          {mood.emoji} {mood.label}
        </span>
      )}
      <span className={styles.dur}>{fmt(song.duration)}</span>

      {/* Mood picker — SIRF ADMIN KO DIKHEGA */}
      {user?.isAdmin && (
        <div className={styles.moodWrap}>
          <button
            className={styles.moodBtn}
            onClick={() => setShowMoodPicker(!showMoodPicker)}
            title="Assign mood"
          >🎭</button>
          {showMoodPicker && (
            <div className={styles.moodDropdown}>
              <div className={styles.moodDropTitle}>Assign Mood</div>
              <div className={styles.moodGrid}>
                {MOODS.map(m => (
                  <button
                    key={m.id}
                    className={`${styles.moodOpt} ${song.mood === m.id ? styles.moodOptActive : ''}`}
                    onClick={() => assignMood(m.id)}
                  >
                    <span>{m.emoji}</span>
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
              {song.mood && (
                <button className={styles.removeMood} onClick={removeMood}>✕ Remove Mood</button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}