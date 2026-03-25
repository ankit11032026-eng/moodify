const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

// ── Middleware ───────────────────────────────────────
app.use(cors({
  origin: [
    process.env.CLIENT_URL || 'http://localhost:3000',
    'https://moodify-client.onrender.com',
    /\.onrender\.com$/
  ],
  credentials: true
}));
app.use(express.json());
app.use(morgan('dev'));

// ── Routes ───────────────────────────────────────────
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/songs',     require('./routes/songs'));
app.use('/api/playlists', require('./routes/playlists'));
app.use('/api/moods',     require('./routes/moods'));

// ── Serve audio files ────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Health check ─────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'OK', app: 'Moodify' }));

// ── Connect MongoDB & Start ──────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅  MongoDB Atlas connected');
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`🎵  Moodify server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('❌  MongoDB connection error:', err.message);
    process.exit(1);
  });