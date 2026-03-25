# 🎵 Moodify

> A full-stack music player with mood-based playlists — built with **MERN stack + MongoDB Atlas**.

---

## ✨ Features

- 🔐 **Auth** — JWT-based register / login / logout
- 🎵 **Upload & Play** — drag & drop MP3/WAV/FLAC/AAC/M4A (up to 50 MB each)
- 🎭 **Mood Playlists** — 8 moods: Happy 😊 Sad 😢 Energetic ⚡ Chill 🌊 Romantic 💕 Angry 🔥 Focus 🧠 Party 🎉
- 🎧 **Full Player** — play/pause, prev/next, shuffle, repeat, seek, volume
- 📚 **Library** — upload, delete, tag songs with moods
- 📋 **Playlists** — create and manage custom playlists
- ☁️ **MongoDB Atlas** — all user data & song metadata persisted in the cloud

---

## 🗂️ Project Structure

```
moodify/
├── server/                  # Express + MongoDB Atlas backend
│   ├── models/
│   │   ├── User.js          # User schema (bcrypt hashed passwords)
│   │   ├── Song.js          # Song metadata + mood tag
│   │   └── Playlist.js      # Playlist schema
│   ├── routes/
│   │   ├── auth.js          # /api/auth  — register, login, me
│   │   ├── songs.js         # /api/songs — upload, mood, like, play, delete
│   │   ├── playlists.js     # /api/playlists
│   │   └── moods.js         # /api/moods — stats, list
│   ├── middleware/
│   │   └── auth.js          # JWT protect middleware
│   ├── uploads/             # Audio files stored here (auto-created)
│   ├── index.js             # Express app entry point
│   ├── .env.example         # ← Copy to .env and fill in
│   └── package.json
│
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.js    # App shell (sidebar + outlet + player)
│   │   │   ├── Sidebar.js   # Navigation, moods, playlists, user
│   │   │   ├── Player.js    # Bottom audio player bar
│   │   │   └── SongRow.js   # Reusable song row with mood picker
│   │   ├── context/
│   │   │   ├── AuthContext.js   # Login state + JWT storage
│   │   │   └── PlayerContext.js # Global audio engine
│   │   ├── pages/
│   │   │   ├── Home.js      # Dashboard with mood grid + recent songs
│   │   │   ├── Library.js   # Upload + full song list
│   │   │   ├── MoodPage.js  # Filtered playlist by mood
│   │   │   ├── PlaylistPage.js
│   │   │   ├── Login.js
│   │   │   └── Register.js
│   │   ├── utils/
│   │   │   └── api.js       # Axios instance with auth interceptor
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
│
├── package.json             # Root — concurrently dev scripts
├── .gitignore
└── README.md
```

---

## 🚀 Setup & Running

### 1. Clone / unzip the project

```bash
cd moodify
```

### 2. Set up MongoDB Atlas

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) and create a free account
2. Create a **free M0 cluster**
3. Under **Database Access** → add a user with password
4. Under **Network Access** → add `0.0.0.0/0` (allow all IPs) or your IP
5. Click **Connect** → **Drivers** → copy the connection string

### 3. Configure environment variables

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/moodify?retryWrites=true&w=majority
JWT_SECRET=pick_any_long_random_string_here
CLIENT_URL=http://localhost:3000
```

### 4. Install all dependencies

```bash
cd ..           # back to moodify root
npm run install:all
```

### 5. Start development servers

```bash
npm run dev
```

This starts:
- **Backend** at `http://localhost:5000`
- **Frontend** at `http://localhost:3000`

Open your browser at **http://localhost:3000** 🎉

---

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login, returns JWT |
| GET | `/api/auth/me` | ✅ | Get current user |
| GET | `/api/songs` | ✅ | List songs (optional `?mood=sad`) |
| POST | `/api/songs/upload` | ✅ | Upload audio file |
| PATCH | `/api/songs/:id/mood` | ✅ | Assign/remove mood tag |
| PATCH | `/api/songs/:id/like` | ✅ | Toggle like |
| PATCH | `/api/songs/:id/play` | ✅ | Increment play count |
| DELETE | `/api/songs/:id` | ✅ | Delete song + file |
| GET | `/api/playlists` | ✅ | Get all playlists |
| POST | `/api/playlists` | ✅ | Create playlist |
| PATCH | `/api/playlists/:id/songs` | ✅ | Add/remove song |
| DELETE | `/api/playlists/:id` | ✅ | Delete playlist |
| GET | `/api/moods/stats` | ✅ | Song counts per mood |
| GET | `/api/moods/list` | ❌ | All mood definitions |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, CSS Modules |
| State | Context API (Auth + Player) |
| HTTP | Axios |
| Backend | Node.js, Express 4 |
| Database | MongoDB Atlas via Mongoose |
| Auth | JWT + bcryptjs |
| File Upload | Multer (disk storage) |
| Notifications | react-hot-toast |
| Dev | concurrently, nodemon |

---

## 🎭 Mood Tags

| Mood | Emoji | Description |
|------|-------|-------------|
| Happy | 😊 | Upbeat & joyful |
| Sad | 😢 | Melancholic melodies |
| Energetic | ⚡ | High-energy bangers |
| Chill | 🌊 | Relaxing vibes |
| Romantic | 💕 | Love songs |
| Angry | 🔥 | Intense tracks |
| Focus | 🧠 | Deep work music |
| Party | 🎉 | Dance floor anthems |

---

## 🔐 Security Notes

- Passwords are hashed with **bcrypt** (12 rounds)
- JWTs expire after **7 days**
- All song routes are protected — users only access their own data
- File uploads are limited to audio types and 50 MB
- Add `.env` to `.gitignore` — never commit secrets

---

## 📦 Production Build

```bash
# Build React client
npm run build

# The server can then serve the build folder:
# In server/index.js, add:
# app.use(express.static(path.join(__dirname, '../client/build')));
# app.get('*', (_, res) => res.sendFile(path.join(__dirname, '../client/build/index.html')));
```

---

Made with ❤️ — Moodify
