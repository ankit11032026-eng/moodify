const mongoose = require('mongoose');

const VALID_MOODS = ['happy', 'sad', 'energetic', 'chill', 'romantic', 'angry', 'focus', 'party'];

const songSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isLink: { type: Boolean, default: false },
  title:    { type: String, required: true, trim: true },
  artist:   { type: String, default: 'Unknown Artist', trim: true },
  duration: { type: Number, default: 0 },           // seconds
  mood:     { type: String, enum: [...VALID_MOODS, null], default: null },
  filename: { type: String, required: true },        // stored file name
  mimetype: { type: String },
  size:     { type: Number },
  plays:    { type: Number, default: 0 },
  liked:    { type: Boolean, default: false },
  createdAt:{ type: Date, default: Date.now },
});

module.exports = mongoose.model('Song', songSchema);
