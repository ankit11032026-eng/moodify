import { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import api from '../utils/api';

const PlayerContext = createContext();

export const PlayerProvider = ({ children }) => {
  const audioRef               = useRef(new Audio());
  const [songs, setSongs]      = useState([]);
  const [currentIdx, setCurrentIdx] = useState(-1);
  const [isPlaying, setIsPlaying]   = useState(false);
  const [progress, setProgress]     = useState(0);
  const [duration, setDuration]     = useState(0);
  const [volume, setVolume]         = useState(0.8);
  const [isShuffle, setIsShuffle]   = useState(false);
  const [isRepeat, setIsRepeat]     = useState(false);

  const audio = audioRef.current;

  useEffect(() => { audio.volume = volume; }, [volume, audio]);

  useEffect(() => {
    const onTime = () => setProgress(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 0);
    const onEnd  = () => {
      if (isRepeat) { audio.currentTime = 0; audio.play(); }
      else nextSong();
    };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('ended', onEnd);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('ended', onEnd);
    };
  });

  const playSong = useCallback((idx, songList) => {
    const list = songList || songs;
    if (idx < 0 || idx >= list.length) return;
    const song = list[idx];
   audio.src = (song.isLink || song.filename.startsWith('http')) 
  ? song.filename 
  : `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/uploads/${song.filename}`;

    audio.play();
    setIsPlaying(true);
    setCurrentIdx(idx);
    if (songList) setSongs(songList);
    // increment play count
    api.patch(`/songs/${song._id}/play`).catch(() => {});
  }, [audio, songs]);

  const togglePlay = useCallback(() => {
    if (audio.paused) { audio.play(); setIsPlaying(true); }
    else { audio.pause(); setIsPlaying(false); }
  }, [audio]);

  const nextSong = useCallback(() => {
    if (!songs.length) return;
    const idx = isShuffle
      ? Math.floor(Math.random() * songs.length)
      : (currentIdx + 1) % songs.length;
    playSong(idx);
  }, [songs, currentIdx, isShuffle, playSong]);

  const prevSong = useCallback(() => {
    if (!songs.length) return;
    if (audio.currentTime > 3) { audio.currentTime = 0; return; }
    const idx = isShuffle
      ? Math.floor(Math.random() * songs.length)
      : (currentIdx - 1 + songs.length) % songs.length;
    playSong(idx);
  }, [songs, currentIdx, isShuffle, audio, playSong]);

  const seek = useCallback((secs) => { audio.currentTime = secs; }, [audio]);

  const currentSong = songs[currentIdx] || null;

  return (
    <PlayerContext.Provider value={{
      songs, setSongs, currentIdx, currentSong,
      isPlaying, progress, duration, volume,
      isShuffle, isRepeat,
      playSong, togglePlay, nextSong, prevSong,
      seek, setVolume,
      setIsShuffle, setIsRepeat,
    }}>
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => useContext(PlayerContext);
