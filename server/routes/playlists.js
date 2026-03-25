const express = require('express');
const Playlist = require('../models/Playlist');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/playlists
router.get('/', protect, async (req, res) => {
  try {
    const playlists = await Playlist.find({ user: req.user._id }).populate('songs');
    res.json(playlists);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/playlists
router.post('/', protect, async (req, res) => {
  try {
    const { name, emoji, mood } = req.body;
    const playlist = await Playlist.create({ user: req.user._id, name, emoji, mood });
    res.status(201).json(playlist);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/playlists/:id/songs — add or remove song
router.patch('/:id/songs', protect, async (req, res) => {
  try {
    const { songId, action } = req.body; // action: 'add' | 'remove'
    const playlist = await Playlist.findOne({ _id: req.params.id, user: req.user._id });
    if (!playlist) return res.status(404).json({ message: 'Playlist not found' });

    if (action === 'add' && !playlist.songs.includes(songId)) playlist.songs.push(songId);
    if (action === 'remove') playlist.songs = playlist.songs.filter(s => s.toString() !== songId);

    await playlist.save();
    await playlist.populate('songs');
    res.json(playlist);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/playlists/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    await Playlist.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Playlist deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
