# 🎵 Blizko Music - Telegram Music Player Bot

A retro-futuristic music player bot for Telegram with Google Drive integration, built with React, Node.js, and Express.

## ✨ Features

- **Retro-Futuristic UI**: Dark theme with neon cyan/magenta glitch effects and scanline animations
- **Music Categories**: Organize tracks into Albums (Альбомы), Singles (Синглы), Features (Фиты), and Demos (Демки)
- **Google Drive Integration**: Stream music directly from your Google Drive folders
- **Full Playback Controls**: Play/pause, skip, volume control, progress bar, and seek functionality
- **Telegram Web App**: Seamless integration with Telegram for easy access
- **User Preferences**: Save volume, theme, and last played track
- **Play History**: Track your listening history
- **Responsive Design**: Optimized for mobile Telegram interface

## 🚀 Quick Start

### Prerequisites
- Node.js 22+
- pnpm package manager
- MySQL database
- Telegram bot token (from @BotFather)
- Google Drive folder with music files

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/blizko-music-bot.git
cd blizko-music-bot

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your configuration

# Run migrations
pnpm drizzle-kit generate
pnpm drizzle-kit migrate

# Start development server
pnpm dev
```

Visit `http://localhost:3000` to see the music player.

## 📁 Project Structure

```
blizko-music-bot/
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable UI components
│   │   ├── lib/           # tRPC client setup
│   │   └── App.tsx        # Main app component
│   └── public/            # Static assets
├── server/                # Express backend
│   ├── routers.ts         # tRPC procedure definitions
│   ├── db.ts              # Database helpers
│   ├── botHandler.ts      # Telegram bot logic
│   ├── audioStreamHandler.ts  # Audio streaming
│   └── _core/             # Core server infrastructure
├── drizzle/               # Database schema and migrations
├── Dockerfile             # Docker configuration
└── package.json           # Dependencies
```

## 🎮 Usage

### For Users
1. Open Telegram and search for `@blizko_music_bot`
2. Click the "Open App" button or use `/start` command
3. Select a category (Albums, Singles, Features, Demos)
4. Click a track to play
5. Use controls to play/pause, skip, and adjust volume

### For Developers

#### Add a New Track
```typescript
const newTrack = await trpc.tracks.create.useMutation({
  title: "Track Name",
  artist: "Artist Name",
  duration: 180,
  googleDriveId: "file-id",
  googleDriveName: "folder/filename.mp3",
  category: "albums",
  coverUrl: "https://example.com/cover.jpg"
});
```

#### Fetch Tracks by Category
```typescript
const { data: tracks } = trpc.tracks.getByCategory.useQuery("albums");
```

#### Stream Audio
```
GET /api/audio/stream/{trackId}
```

## 🔧 Configuration

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions and environment variable setup.

## 🎨 Design

The UI features a retro-futuristic "system failure" aesthetic with:
- Deep black background with faint horizontal scanlines
- Bold white sans-serif typography with chromatic aberration effects
- Neon cyan (#00FFFF) and magenta (#FF00FF) accent colors
- Technical artifacts like monospace error codes and geometric brackets
- Digital noise and glitch effects for a dystopian atmosphere

## 📦 Tech Stack

- **Frontend**: React 19, Tailwind CSS 4, Vite
- **Backend**: Express.js, tRPC 11, Node.js
- **Database**: MySQL with Drizzle ORM
- **Authentication**: Manus OAuth
- **Bot**: Telegram Bot API
- **Storage**: Google Drive (via rclone), S3 (for album artwork)
- **Deployment**: Docker, Railway/Render

## 📝 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For issues or questions, please open an issue on GitHub or contact the maintainer.

---

**Made with ❤️ for music lovers**
