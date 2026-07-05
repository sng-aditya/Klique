import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { registerHandlers } from './socket/handlers.js';

const app = express();
const httpServer = createServer(app);

// CORS config — allow Vite dev server and production origins
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:4173',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST'],
}));

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
  },
});

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ status: 'ok', game: 'Klique', uptime: process.uptime() });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Register socket handlers
registerHandlers(io);

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`\n🎮 Klique server running on port ${PORT}\n`);
});
