# Klique – Team Synergy Party Game

Klique is a real-time multiplayer social party game built to test and reveal the strength of mental connections between friends and teams. Play it to find out who is truly on the same wavelength!

## Features

- **Multiplayer Lobby & Teams**: Supports 2 to 6 teams (minimum 2 players per team). Host has full room management controls including live team renaming.
- **5 Scenario Categories**: Friends, Office, Deep, Funny, and Life Choices (20 questions each, total 100 questions).
- **Dynamic Scoring**: Score 100 points per matching player. Earn a 200-point bonus for a **Perfect Sync 🔥** (when everyone on the team picks the same answer).
- **Light & Dark Mode**: Seamless, premium visual transitions between clean light mode and deep cosmic dark mode.
- **E2E Real-time Updates**: Powered by WebSockets (Socket.IO) for instant state syncing across all active players.
- **Podium & Fun Awards**:
  - 🧠 **Most Predictable**: Matched team majority most often.
  - 😈 **Chaos Maker**: Voted uniquely most of the time.
  - 🤝 **Perfect Partners**: Highest matching percentage between two players.
  - 👽 **Different Species**: Lowest matching percentage between two players.

---

## Tech Stack

- **Frontend**: Vite + React, Framer Motion (premium animations), Canvas Confetti (celebrations)
- **Backend**: Node.js + Express, Socket.IO
- **Design System**: Vanilla CSS with comprehensive dark/light tokens.

---

## Local Development

Start both the backend server and frontend client concurrently:

```bash
# 1. Install all dependencies
npm run install:all

# 2. Start both servers in dev mode
npm run dev
```

The application runs on:
- Frontend Client: [http://localhost:5173](http://localhost:5173)
- Backend API Server: [http://localhost:3001](http://localhost:3001)

---

## Deployment

### Backend (Render)
- Deploy as a **Web Service**.
- **Root Directory**: `server`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Environment Variables**:
  - `CLIENT_URL`: URL of the deployed frontend.

### Frontend (Netlify)
- Deploy the repository. Netlify will detect `netlify.toml` automatically.
- **Build Command**: `npm run build`
- **Publish Directory**: `client/dist`
- **Environment Variables**:
  - `VITE_SERVER_URL`: URL of your deployed backend service.
