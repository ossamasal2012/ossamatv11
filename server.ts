import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface Channel {
  id: string;
  name: string;
  url: string;
  imageUrl: string;
  groupId?: string;
  createdAt: number;
}

interface Group {
  id: string;
  name: string;
  imageUrl: string;
  createdAt: number;
}

// In-memory store (will reset on server restart, but works for demo)
let groups: Group[] = [
  { id: '1', name: 'باقة الرياضة', imageUrl: 'https://picsum.photos/seed/sports/400/200', createdAt: Date.now() },
  { id: '2', name: 'باقة الأفلام', imageUrl: 'https://picsum.photos/seed/movies/400/200', createdAt: Date.now() },
];

let channels: Channel[] = [
  { id: 'c1', name: 'بي إن سبورت 1', url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', imageUrl: 'https://picsum.photos/seed/be1/100/100', groupId: '1', createdAt: Date.now() },
  { id: 'c2', name: 'قناة الجزيرة', url: 'https://live-hls-web-aje.akamaized.net/hls/live/2030303/aje/index.m3u8', imageUrl: 'https://picsum.photos/seed/aje/100/100', groupId: '1', createdAt: Date.now() },
  { id: 'c3', name: 'جوجل', url: 'https://www.google.com', imageUrl: 'https://picsum.photos/seed/google/100/100', createdAt: Date.now() },
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/groups", (req, res) => {
    res.json(groups);
  });

  app.post("/api/groups", (req, res) => {
    const newGroup = { ...req.body, id: Math.random().toString(36).substr(2, 9), createdAt: Date.now() };
    groups.push(newGroup);
    res.json(newGroup);
  });

  app.put("/api/groups/:id", (req, res) => {
    const { id } = req.params;
    groups = groups.map(g => g.id === id ? { ...g, ...req.body } : g);
    res.json(groups.find(g => g.id === id));
  });

  app.delete("/api/groups/:id", (req, res) => {
    const { id } = req.params;
    groups = groups.filter(g => g.id !== id);
    channels = channels.filter(c => c.groupId !== id);
    res.json({ success: true });
  });

  app.get("/api/channels", (req, res) => {
    res.json(channels);
  });

  app.post("/api/channels", (req, res) => {
    const newChannel = { ...req.body, id: Math.random().toString(36).substr(2, 9), createdAt: Date.now() };
    channels.push(newChannel);
    res.json(newChannel);
  });

  app.put("/api/channels/:id", (req, res) => {
    const { id } = req.params;
    channels = channels.map(c => c.id === id ? { ...c, ...req.body } : c);
    res.json(channels.find(c => c.id === id));
  });

  app.delete("/api/channels/:id", (req, res) => {
    const { id } = req.params;
    channels = channels.filter(c => c.id !== id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
