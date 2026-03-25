const express = require('express');
const Song = require('../models/Song');
const { protect } = require('../middleware/auth');

const router = express.Router();

const MOODS = [
  { id: 'happy',     label: 'Happy',     emoji: '😊', bg: 'linear-gradient(135deg,#f7971e,#ffd200)' },
  { id: 'sad',       label: 'Sad',       emoji: '😢', bg: 'linear-gradient(135deg,#2c3e7a,#4a6fa5)' },
  { id: 'energetic', label: 'Energetic', emoji: '⚡', bg: 'linear-gradient(135deg,#f7535a,#f0890a)' },
  { id: 'chill',     label: 'Chill',     emoji: '🌊', bg: 'linear-gradient(135deg,#11998e,#38ef7d)' },
  { id: 'romantic',  label: 'Romantic',  emoji: '💕', bg: 'linear-gradient(135deg,#c94b8a,#f06292)' },
  { id: 'angry',     label: 'Angry',     emoji: '🔥', bg: 'linear-gradient(135deg,#7b0000,#e53935)' },
  { id: 'focus',     label: 'Focus',     emoji: '🧠', bg: 'linear-gradient(135deg,#373b44,#4286f4)' },
  { id: 'party',     label: 'Party',     emoji: '🎉', bg: 'linear-gradient(135deg,#7f00ff,#e100ff)' },
];

// GET /api/moods/stats
router.get('/stats', protect, async (req, res) => {
  try {
    const agg = await Song.aggregate([
      { $match: { user: req.user._id, mood: { $ne: null } } },
      { $group: { _id: '$mood', count: { $sum: 1 } } },
    ]);
    const counts = {};
    agg.forEach(a => (counts[a._id] = a.count));
    const stats = MOODS.map(m => ({ ...m, count: counts[m.id] || 0 }));
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/moods/list
router.get('/list', (_, res) => res.json(MOODS));

module.exports = router;
