const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cloudinary = require('cloudinary').v2;
const Song = require('../models/Song');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Cookies path for yt-dlp
const cookiesPath = '/tmp/cookies.txt';

// Cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Local temp storage
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  fileFilter: (_, file, cb) => {
    const allowed = /mp3|wav|ogg|flac|aac|m4a/;
    cb(null, allowed.test(path.extname(file.originalname).toLowerCase()));
  },
  limits: { fileSize: 50 * 1024 * 1024 },
});

// GET — all songs
router.get('/', protect, async (req, res) => {
  try {
    const { mood } = req.query;
    const filter = {};
    if (mood) filter.mood = mood;
    const songs = await Song.find(filter).sort({ createdAt: -1 });
    res.json(songs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /upload — ADMIN ONLY — Cloudinary pe upload
router.post('/upload', protect, adminOnly, upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No audio file provided' });

    const result = await cloudinary.uploader.upload(req.file.path, {
      resource_type: 'video',
      folder: 'moodify',
      public_id: `song_${Date.now()}`,
    });

    fs.unlinkSync(req.file.path);

    const { title, artist, duration, mood } = req.body;
    const song = await Song.create({
      user:     req.user._id,
      title:    title || req.file.originalname.replace(/\.[^.]+$/, ''),
      artist:   artist || 'Unknown Artist',
      duration: Number(duration) || 0,
      mood:     mood || null,
      filename: result.secure_url,
      mimetype: req.file.mimetype,
      size:     req.file.size,
      isLink:   true,
    });

    res.status(201).json(song);
  } catch (err) {
    console.error('Upload error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// PATCH mood — ADMIN ONLY
router.patch('/:id/mood', protect, adminOnly, async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) return res.status(404).json({ message: 'Song not found' });
    song.mood = req.body.mood || null;
    await song.save();
    res.json(song);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH like
router.patch('/:id/like', protect, async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) return res.status(404).json({ message: 'Song not found' });
    song.liked = !song.liked;
    await song.save();
    res.json(song);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH play count
router.patch('/:id/play', protect, async (req, res) => {
  try {
    const song = await Song.findByIdAndUpdate(
      req.params.id,
      { $inc: { plays: 1 } },
      { new: true }
    );
    res.json(song);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST add-link — ADMIN ONLY
router.post('/add-link', protect, adminOnly, async (req, res) => {
  try {
    const { url, title, artist, mood } = req.body;
    if (!url) return res.status(400).json({ message: 'URL required' });

    const isYouTube = /youtube\.com|youtu\.be/.test(url);

    if (isYouTube) {
      const ytdlp = require('yt-dlp-exec');
      const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
      
      // ✅ Extension nahi, yt-dlp khud best format choose karega
      const tempPath = path.join(__dirname, '../uploads', unique);

      // ✅ Cookies env se file mein likhdo
if (process.env.YOUTUBE_COOKIES) {
  fs.writeFileSync(cookiesPath, process.env.YOUTUBE_COOKIES);
}

let info = {};
try {
  info = await ytdlp(url, {
    dumpSingleJson: true,
    noCheckCertificates: true,
    noWarnings: true,
    cookies: cookiesPath,
  });
} catch (e) {
  console.log('Info fetch failed, continuing...', e.message);
}

// ✅ Main audio download wrapped in try-catch
try {
  await ytdlp(url, {
    extractAudio: true,
    audioFormat: 'mp3',
    audioQuality: '0',
    output: tempPath + '.%(ext)s',
    noCheckCertificates: true,
    noWarnings: true,
    cookies: cookiesPath,
    format: 'bestaudio/best', // ✅ flexible format
    addHeader: [
      'referer:youtube.com',
      'user-agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    ],
  });
} catch (err) {
  console.error("yt-dlp failed:", err.message);
  return res.status(500).json({ message: "Download failed from YouTube" });
}

      // ✅ Jo bhi file bani ho usse dhundho
      const files = fs.readdirSync(uploadDir).filter(f => f.startsWith(unique));
      if (files.length === 0) throw new Error('Downloaded file not found');
      const actualPath = path.join(uploadDir, files[0]);

      const result = await cloudinary.uploader.upload(actualPath, {
        resource_type: 'video',
        folder: 'moodify',
        public_id: `yt_${unique}`,
      });

      // ✅ Temp file delete
      if (fs.existsSync(actualPath)) fs.unlinkSync(actualPath);

      const song = await Song.create({
        user:     req.user._id,
        title:    title || info.title || 'Unknown',
        artist:   artist || info.uploader || 'Unknown Artist',
        duration: info.duration || 0,
        mood:     mood || null,
        filename: result.secure_url,
        mimetype: 'audio/mpeg',
        size:     0,
        isLink:   true,
      });

      return res.status(201).json(song);
    }

    // Direct link
    const song = await Song.create({
      user:     req.user._id,
      title:    title || 'Unknown',
      artist:   artist || 'Unknown Artist',
      duration: 0,
      mood:     mood || null,
      filename: url,
      mimetype: 'audio/mpeg',
      size:     0,
      isLink:   true,
    });

    res.status(201).json(song);

  } catch (err) {
    console.error('Link add error:', err.message);
    res.status(500).json({ message: 'Failed: ' + err.message });
  }
});

// DELETE — ADMIN ONLY
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) return res.status(404).json({ message: 'Song not found' });

    if (song.isLink && song.filename.includes('cloudinary')) {
      const publicId = song.filename.split('/').pop().split('.')[0];
      await cloudinary.uploader.destroy(`moodify/${publicId}`, { resource_type: 'video' });
    }

    await song.deleteOne();
    res.json({ message: 'Song deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;