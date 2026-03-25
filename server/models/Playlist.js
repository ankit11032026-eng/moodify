const mongoose = require('mongoose');

const playlistSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:      { type: String, required: true, trim: true },
  emoji:     { type: String, default: '🎵' },
  songs:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'Song' }],
  mood:      { type: String, default: null },        // auto-mood playlist if set
  isPublic:  { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Playlist', playlistSchema);
