import { usePlayer } from '../context/PlayerContext';
import styles from './Player.module.css';

const fmt = (s) => {
  if (!s || isNaN(s)) return '0:00';
  return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
};

export default function Player() {
  const {
    currentSong, isPlaying, progress, duration, volume,
    isShuffle, isRepeat,
    togglePlay, nextSong, prevSong, seek, setVolume,
    setIsShuffle, setIsRepeat,
  } = usePlayer();

  const pct = duration ? (progress / duration) * 100 : 0;

  return (
    <footer className={styles.player}>
      {/* Now Playing */}
      <div className={styles.nowPlaying}>
        <div className={styles.thumb}>🎵</div>
        <div className={styles.info}>
          <div className={styles.title}>{currentSong?.title || 'No song playing'}</div>
          <div className={styles.artist}>{currentSong?.artist || '—'}</div>
        </div>
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        <div className={styles.buttons}>
          <button
            className={`${styles.ctrlBtn} ${isShuffle ? styles.active : ''}`}
            onClick={() => setIsShuffle(!isShuffle)}
            title="Shuffle"
          >
            <ShuffleIcon />
          </button>
          <button className={styles.ctrlBtn} onClick={prevSong} title="Previous">
            <PrevIcon />
          </button>
          <button className={styles.playBtn} onClick={togglePlay}>
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button className={styles.ctrlBtn} onClick={nextSong} title="Next">
            <NextIcon />
          </button>
          <button
            className={`${styles.ctrlBtn} ${isRepeat ? styles.active : ''}`}
            onClick={() => setIsRepeat(!isRepeat)}
            title="Repeat"
          >
            <RepeatIcon />
          </button>
        </div>
        <div className={styles.progressRow}>
          <span className={styles.time}>{fmt(progress)}</span>
          <div
            className={styles.progressBar}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              seek(((e.clientX - rect.left) / rect.width) * duration);
            }}
          >
            <div className={styles.progressFill} style={{ width: `${pct}%` }}>
              <div className={styles.progressDot} />
            </div>
          </div>
          <span className={styles.time}>{fmt(duration)}</span>
        </div>
      </div>

      {/* Volume */}
      <div className={styles.extras}>
        <VolumeIcon />
        <div
          className={styles.volBar}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setVolume(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
          }}
        >
          <div className={styles.volFill} style={{ width: `${volume * 100}%` }} />
        </div>
      </div>
    </footer>
  );
}

const PlayIcon  = () => <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M5 3l14 9-14 9V3z"/></svg>;
const PauseIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>;
const PrevIcon  = () => <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M3.3 3a.75.75 0 0 1 .75.75V11.25l14.89-8.335a.75.75 0 0 1 1.11.66v16.853a.75.75 0 0 1-1.11.659L4.05 12.75v7.5a.75.75 0 0 1-1.5 0v-16.5A.75.75 0 0 1 3.3 3z"/></svg>;
const NextIcon  = () => <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M20.7 3a.75.75 0 0 0-.75.75V11.25L5.06 2.915a.75.75 0 0 0-1.11.66v16.853a.75.75 0 0 0 1.11.659L19.95 12.75v7.5a.75.75 0 0 0 1.5 0v-16.5A.75.75 0 0 0 20.7 3z"/></svg>;
const ShuffleIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M16 3h5v5l-1.8-1.8-4.4 4.4-1.4-1.4 4.4-4.4L16 3zM5 3l4 4-1.4 1.4L4 4.8 2 7V3h3zm14 11l1.8-1.8L23 14v5h-5l1.8-1.8-4.4-4.4 1.4-1.4 4.2 4.2zM5 21H2v-4l2 2.2 3.6-3.6 1.4 1.4L5.8 20.2 5 21z"/></svg>;
const RepeatIcon  = () => <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M17 2l4 4-4 4V7H7a1 1 0 0 0-1 1v4H4V8a3 3 0 0 1 3-3h10V2zM7 22l-4-4 4-4v3h10a1 1 0 0 0 1-1v-4h2v4a3 3 0 0 1-3 3H7v3z"/></svg>;
const VolumeIcon  = () => <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" style={{color:'var(--text-muted)'}}><path d="M13 3.786v16.428a.5.5 0 0 1-.79.406L7.5 17H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h2.5l4.71-3.62a.5.5 0 0 1 .79.406zm3.5 2.927a.75.75 0 0 1 1.06 0A6.48 6.48 0 0 1 19.5 12a6.48 6.48 0 0 1-1.94 4.587.75.75 0 1 1-1.06-1.06A4.98 4.98 0 0 0 18 12a4.98 4.98 0 0 0-1.5-3.527.75.75 0 0 1 0-1.06z"/></svg>;
