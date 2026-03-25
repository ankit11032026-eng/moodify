import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { usePlayer } from '../context/PlayerContext';
import api from '../utils/api';
import SongRow from '../components/SongRow';
import styles from './MoodPage.module.css';

const MOODS = {
  happy:     { label:'Happy',     emoji:'😊', bg:'linear-gradient(135deg,#f7971e,#ffd200)',      desc:'Upbeat & joyful tracks to lift your spirits' },
  sad:       { label:'Sad',       emoji:'😢', bg:'linear-gradient(135deg,#2c3e7a,#4a6fa5)',      desc:'Melancholic melodies for the heavy-hearted' },
  energetic: { label:'Energetic', emoji:'⚡', bg:'linear-gradient(135deg,#f7535a,#f0890a)',      desc:'High-energy bangers to get you pumped' },
  chill:     { label:'Chill',     emoji:'🌊', bg:'linear-gradient(135deg,#11998e,#38ef7d)',      desc:'Relaxing vibes for a calm state of mind' },
  romantic:  { label:'Romantic',  emoji:'💕', bg:'linear-gradient(135deg,#c94b8a,#f06292)',      desc:'Love songs and tender moments' },
  angry:     { label:'Angry',     emoji:'🔥', bg:'linear-gradient(135deg,#7b0000,#e53935)',      desc:'Intense tracks to channel your inner rage' },
  focus:     { label:'Focus',     emoji:'🧠', bg:'linear-gradient(135deg,#373b44,#4286f4)',      desc:'Deep work music to stay in the zone' },
  party:     { label:'Party',     emoji:'🎉', bg:'linear-gradient(135deg,#7f00ff,#e100ff)',      desc:'Dance floor anthems all night long' },
};

export default function MoodPage() {
  const { moodId } = useParams();
  const { playSong } = usePlayer();
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const mood = MOODS[moodId] || {};

  const fetchSongs = () =>
    api.get(`/songs?mood=${moodId}`).then(r => setSongs(r.data)).finally(() => setLoading(false));

  useEffect(() => { setLoading(true); fetchSongs(); }, [moodId]);

  if (loading) return <div className={styles.loading}><div className="spinner" /></div>;

  return (
    <div className={styles.page}>
      {/* Header banner */}
      <div className={styles.banner} style={{ background: mood.bg }}>
        <div className={styles.bannerNoise} />
        <div className={styles.bannerContent}>
          <div className={styles.moodEmoji}>{mood.emoji}</div>
          <div>
            <div className={styles.moodType}>Mood Playlist</div>
            <div className={styles.moodTitle}>{mood.label}</div>
            <div className={styles.moodDesc}>{mood.desc}</div>
            <div className={styles.moodMeta}>{songs.length} songs</div>
          </div>
        </div>
        {songs.length > 0 && (
          <button className={styles.playAllBtn} onClick={() => playSong(0, songs)}>
            <svg viewBox="0 0 24 24" fill="black" width="20" height="20"><path d="M5 3l14 9-14 9V3z"/></svg>
            Play All
          </button>
        )}
      </div>

      {/* Songs */}
      <div className={styles.content}>
        {songs.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyEmoji}>{mood.emoji}</div>
            <div className={styles.emptyTitle}>No songs tagged as {mood.label} yet</div>
            <div className={styles.emptyDesc}>
              Go to Your Library, hover over a song, and click 🎭 to assign this mood.
            </div>
          </div>
        ) : (
          <div className={styles.list}>
            {songs.map((song, i) => (
              <SongRow key={song._id} song={song} index={i} allSongs={songs} onMoodChange={fetchSongs} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
