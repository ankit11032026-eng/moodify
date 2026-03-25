import { useEffect, useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import SongRow from '../components/SongRow';
import styles from './Library.module.css';

const MOODS = [
  { id: 'happy',     emoji: '😊', label: 'Happy' },
  { id: 'sad',       emoji: '😢', label: 'Sad' },
  { id: 'energetic', emoji: '⚡', label: 'Energetic' },
  { id: 'chill',     emoji: '🌊', label: 'Chill' },
  { id: 'romantic',  emoji: '💕', label: 'Romantic' },
  { id: 'angry',     emoji: '🔥', label: 'Angry' },
  { id: 'focus',     emoji: '🧠', label: 'Focus' },
  { id: 'party',     emoji: '🎉', label: 'Party' },
];

export default function Library() {
  const { user } = useAuth();
  const [songs, setSongs]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver]   = useState(false);

  // File upload modal
  const [showModal, setShowModal]       = useState(false);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [selectedMood, setSelectedMood] = useState('');

  // Link modal
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl]             = useState('');
  const [linkTitle, setLinkTitle]         = useState('');
  const [linkArtist, setLinkArtist]       = useState('');
  const [linkMood, setLinkMood]           = useState('');
  const [linkSaving, setLinkSaving]       = useState(false);

  const fileRef = useRef();

  const fetchSongs = () =>
    api.get('/songs').then(r => setSongs(r.data)).finally(() => setLoading(false));

  useEffect(() => { fetchSongs(); }, []);

  // ── File upload ──────────────────────────────────
  const handleFiles = (files) => {
    if (!user?.isAdmin) return toast.error('Only admin can upload songs');
    const audio = Array.from(files).filter(f =>
      f.type.startsWith('audio/') || /\.(mp3|wav|ogg|flac|aac|m4a)$/i.test(f.name)
    );
    if (!audio.length) return toast.error('No audio files found');
    setPendingFiles(audio);
    setSelectedMood('');
    setShowModal(true);
  };

  const uploadFiles = async () => {
    setShowModal(false);
    setUploading(true);
    let success = 0;
    for (const file of pendingFiles) {
      try {
        const form = new FormData();
        form.append('audio', file);
        const base = file.name.replace(/\.[^.]+$/, '');
        const parts = base.split(/[-–—]/);
        form.append('title',  parts.length >= 2 ? parts.slice(1).join('-').trim() : base.trim());
        form.append('artist', parts.length >= 2 ? parts[0].trim() : 'Unknown Artist');
        if (selectedMood) form.append('mood', selectedMood);
        await api.post('/songs/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
        success++;
      } catch {
        toast.error(`Failed to upload ${file.name}`);
      }
    }
    const moodLabel = MOODS.find(m => m.id === selectedMood);
    if (success) toast.success(`✅ Uploaded ${success} song${success > 1 ? 's' : ''}${moodLabel ? ` as ${moodLabel.emoji} ${moodLabel.label}` : ''}`);
    setUploading(false);
    setPendingFiles([]);
    fetchSongs();
  };

  // ── Link add ─────────────────────────────────────
  const openLinkModal = () => {
    setLinkUrl(''); setLinkTitle(''); setLinkArtist(''); setLinkMood('');
    setShowLinkModal(true);
  };

  const saveLinkSong = async () => {
    if (!linkUrl.trim()) return toast.error('URL daalo');
    if (!linkTitle.trim()) return toast.error('Title daalo');
    setLinkSaving(true);
    try {
      await api.post('/songs/add-link', {
        url:    linkUrl.trim(),
        title:  linkTitle.trim(),
        artist: linkArtist.trim() || 'Unknown Artist',
        mood:   linkMood || null,
      });
      toast.success('✅ Song added!');
      setShowLinkModal(false);
      fetchSongs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add song');
    } finally {
      setLinkSaving(false);
    }
  };

  // ── Delete ───────────────────────────────────────
  const deleteSong = async (id) => {
    if (!user?.isAdmin) return;
    if (!window.confirm('Delete this song?')) return;
    await api.delete(`/songs/${id}`);
    toast.success('Deleted');
    fetchSongs();
  };

  if (loading) return <div className={styles.loading}><div className="spinner" /></div>;

  return (
    <div className={styles.page}>

      {/* ── File Upload Modal ── */}
      {showModal && (
        <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>🎵 Select Mood for Upload</div>
            <div className={styles.modalSub}>{pendingFiles.length} file{pendingFiles.length > 1 ? 's' : ''} selected</div>
            <div className={styles.moodGrid}>
              <button className={`${styles.moodOpt} ${selectedMood === '' ? styles.moodOptActive : ''}`} onClick={() => setSelectedMood('')}>
                <span>🎵</span><span>No Mood</span>
              </button>
              {MOODS.map(m => (
                <button key={m.id} className={`${styles.moodOpt} ${selectedMood === m.id ? styles.moodOptActive : ''}`} onClick={() => setSelectedMood(m.id)}>
                  <span>{m.emoji}</span><span>{m.label}</span>
                </button>
              ))}
            </div>
            <div className={styles.modalActions}>
              <button className={styles.modalCancel} onClick={() => setShowModal(false)}>Cancel</button>
              <button className={styles.modalUpload} onClick={uploadFiles}>
                Upload {pendingFiles.length} Song{pendingFiles.length > 1 ? 's' : ''}
                {selectedMood ? ` as ${MOODS.find(m => m.id === selectedMood)?.emoji}` : ''}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Link Modal ── */}
      {showLinkModal && (
        <div className={styles.modalOverlay} onClick={() => setShowLinkModal(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalTitle}>🔗 Add Song by Link</div>
            <div className={styles.modalSub}>Direct MP3/audio URL paste karo</div>

            <div className={styles.linkForm}>
              <label className={styles.linkLabel}>Audio URL *</label>
              <input
                className={styles.linkInput}
                placeholder="https://example.com/song.mp3"
                value={linkUrl}
                onChange={e => setLinkUrl(e.target.value)}
              />
              <label className={styles.linkLabel}>Song Title *</label>
              <input
                className={styles.linkInput}
                placeholder="Song ka naam"
                value={linkTitle}
                onChange={e => setLinkTitle(e.target.value)}
              />
              <label className={styles.linkLabel}>Artist</label>
              <input
                className={styles.linkInput}
                placeholder="Artist ka naam"
                value={linkArtist}
                onChange={e => setLinkArtist(e.target.value)}
              />
              <label className={styles.linkLabel}>Mood (optional)</label>
              <div className={styles.moodGrid} style={{marginTop:8}}>
                <button className={`${styles.moodOpt} ${linkMood === '' ? styles.moodOptActive : ''}`} onClick={() => setLinkMood('')}>
                  <span>🎵</span><span>No Mood</span>
                </button>
                {MOODS.map(m => (
                  <button key={m.id} className={`${styles.moodOpt} ${linkMood === m.id ? styles.moodOptActive : ''}`} onClick={() => setLinkMood(m.id)}>
                    <span>{m.emoji}</span><span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.modalActions}>
              <button className={styles.modalCancel} onClick={() => setShowLinkModal(false)}>Cancel</button>
              <button className={styles.modalUpload} onClick={saveLinkSong} disabled={linkSaving}>
                {linkSaving ? 'Adding...' : '+ Add Song'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Header ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Music Library</h1>
          <p className={styles.subtitle}>{songs.length} songs available</p>
        </div>
        {user?.isAdmin && (
          <div className={styles.headerBtns}>
            <button className={styles.linkBtn} onClick={openLinkModal}>🔗 Add by Link</button>
            <button className={styles.uploadBtn} onClick={() => fileRef.current.click()} disabled={uploading}>
              {uploading ? <span className="spinner" style={{width:16,height:16,borderWidth:2}} /> : '+ Upload Songs'}
            </button>
          </div>
        )}
      </div>

      {user?.isAdmin && (
        <input ref={fileRef} type="file" multiple accept="audio/*"
          style={{ display: 'none' }}
          onChange={e => handleFiles(e.target.files)}
        />
      )}

      {songs.length === 0 && user?.isAdmin && (
        <div
          className={`${styles.dropZone} ${dragOver ? styles.dragOver : ''}`}
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
          onClick={() => fileRef.current.click()}
        >
          <div className={styles.dropIcon}>🎵</div>
          <div className={styles.dropTitle}>Drop your music here</div>
          <div className={styles.dropSub}>MP3 · WAV · FLAC · AAC · M4A — up to 50 MB each</div>
        </div>
      )}

      {songs.length === 0 && !user?.isAdmin && (
        <div className={styles.emptyUser}>
          <div className={styles.dropIcon}>🎵</div>
          <div className={styles.dropTitle}>No songs yet</div>
          <div className={styles.dropSub}>Admin hasn't uploaded any songs yet!</div>
        </div>
      )}

      {songs.length > 0 && (
        <>
          {user?.isAdmin && (
            <div
              className={`${styles.miniDrop} ${dragOver ? styles.dragOver : ''}`}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
            >
              {dragOver ? '⬇ Drop to upload' : '⬆ Drag songs here to add more'}
            </div>
          )}
          <div className={styles.tableHeader}>
            <span className={styles.thNum}>#</span>
            <span className={styles.thTitle}>Title</span>
            <span className={styles.thMood}>Mood</span>
            <span className={styles.thDur}>Duration</span>
            {user?.isAdmin && <span />}
          </div>
          <div className={styles.list}>
            {songs.map((song, i) => (
              <div key={song._id} className={styles.rowWrap}>
                <SongRow song={song} index={i} allSongs={songs} onMoodChange={fetchSongs} />
                {user?.isAdmin && (
                  <button className={styles.deleteBtn} onClick={() => deleteSong(song._id)} title="Delete">
                    <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
                      <path d="M7 4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2h4a1 1 0 1 1 0 2h-1.069l-.867 12.142A2 2 0 0 1 17.069 22H6.93a2 2 0 0 1-1.995-1.858L4.069 8H3a1 1 0 0 1 0-2h4V4zm2 2h6V4H9v2zM6.074 8l.857 12H17.07L17.926 8H6.074zM10 10a1 1 0 0 1 1 1v6a1 1 0 1 1-2 0v-6a1 1 0 0 1 1-1zm4 0a1 1 0 0 1 1 1v6a1 1 0 1 1-2 0v-6a1 1 0 0 1 1-1z"/>
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}