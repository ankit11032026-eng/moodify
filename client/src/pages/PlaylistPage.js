import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePlayer } from '../context/PlayerContext';
import api from '../utils/api';
import SongRow from '../components/SongRow';
import toast from 'react-hot-toast';
import styles from './PlaylistPage.module.css';

export default function PlaylistPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playSong } = usePlayer();
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetch = () =>
    api.get('/playlists').then(r => {
      const p = r.data.find(p => p._id === id);
      if (!p) navigate('/');
      else setPlaylist(p);
    }).finally(() => setLoading(false));

  useEffect(() => { fetch(); }, [id]);

  const deletePlaylist = async () => {
    if (!window.confirm(`Delete "${playlist.name}"?`)) return;
    await api.delete(`/playlists/${id}`);
    toast.success('Playlist deleted');
    navigate('/');
  };

  if (loading) return <div className={styles.loading}><div className="spinner" /></div>;
  if (!playlist) return null;

  const songs = playlist.songs || [];

  return (
    <div className={styles.page}>
      <div className={styles.banner}>
        <div className={styles.bannerThumb}>{playlist.emoji}</div>
        <div className={styles.bannerInfo}>
          <div className={styles.bannerType}>Playlist</div>
          <div className={styles.bannerTitle}>{playlist.name}</div>
          <div className={styles.bannerMeta}>{songs.length} songs</div>
        </div>
      </div>

      <div className={styles.actions}>
        {songs.length > 0 && (
          <button className={styles.playBtn} onClick={() => playSong(0, songs)}>
            <svg viewBox="0 0 24 24" fill="black" width="18" height="18"><path d="M5 3l14 9-14 9V3z"/></svg>
            Play
          </button>
        )}
        <button className={styles.deleteBtn} onClick={deletePlaylist}>Delete Playlist</button>
      </div>

      {songs.length === 0 ? (
        <div className={styles.empty}>No songs in this playlist yet.</div>
      ) : (
        <div className={styles.list}>
          {songs.map((song, i) => (
            <SongRow key={song._id} song={song} index={i} allSongs={songs} onMoodChange={fetch} />
          ))}
        </div>
      )}
    </div>
  );
}
