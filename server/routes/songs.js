const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Song = require('../models/Song');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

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

// ALL users can see ALL songs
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

// ADMIN ONLY
router.post('/upload', protect, adminOnly, upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No audio file provided' });
    const { title, artist, duration, mood } = req.body;
    const song = await Song.create({
      user:     req.user._id,
      title:    title || req.file.originalname.replace(/\.[^.]+$/, ''),
      artist:   artist || 'Unknown Artist',
      duration: Number(duration) || 0,
      mood:     mood || null,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size:     req.file.size,
    });
    res.status(201).json(song);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADMIN ONLY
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

// POST /api/songs/add-link — ADMIN ONLY (YouTube + Direct MP3)
router.post('/add-link', protect, adminOnly, async (req, res) => {
  try {
    const { url, title, artist, mood } = req.body;
    if (!url) return res.status(400).json({ message: 'URL required' });

    const isYouTube = /youtube\.com|youtu\.be/.test(url);

    if (isYouTube) {
      const ytdlp = require('yt-dlp-exec');
      const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const outputFilename = unique + '.mp3';
      const outputPath = path.join(__dirname, '../uploads', outputFilename);

      // Pehle info lo
      let info = {};
      try {
        info = await ytdlp(url, {
          dumpSingleJson: true,
          noCheckCertificates: true,
          noWarnings: true,
        });
      } catch (e) {
        console.log('Info fetch failed, continuing...');
      }

      // Audio download karo
      await ytdlp(url, {
        extractAudio: true,
        audioFormat: 'mp3',
        audioQuality: '0',
        output: outputPath,
        noCheckCertificates: true,
        noWarnings: true,
      });

      const song = await Song.create({
        user:     req.user._id,
        title:    title || info.title || 'Unknown',
        artist:   artist || info.uploader || 'Unknown Artist',
        duration: info.duration || 0,
        mood:     mood || null,
        filename: outputFilename,
        mimetype: 'audio/mpeg',
        size:     0,
        isLink:   false,
      });

      return res.status(201).json(song);
    }

    // Direct MP3 link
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
// ADMIN ONLY
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) return res.status(404).json({ message: 'Song not found' });
    const filePath = path.join(__dirname, '../uploads', song.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await song.deleteOne();
    res.json({ message: 'Song deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;