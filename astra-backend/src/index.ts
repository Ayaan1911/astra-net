import express from "express";
import cors from "cors";
import { Pool } from "pg";
import { createServer } from "http";
import { Server as IoServer } from "socket.io";
import orbitRouter from './routes/orbit.js';
import earthRouter from './routes/earth.js';
import solarRouter from './routes/solar.js';

const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL || "postgres://postgres:postgres@db:5432/astrohack" 
});

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/v1/orbit', orbitRouter);
app.use('/api/v1/earth', earthRouter);
app.use('/api/v1/solar', solarRouter);

// Health check
app.get("/api/v1/health", (_, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// List orbit objects
app.get("/api/v1/orbit/objects", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 200;
    const { rows } = await pool.query(
      "SELECT id, name, tle_line1, tle_line2, created_at FROM tle_objects ORDER BY id DESC LIMIT $1",
      [limit]
    );
    res.json({ count: rows.length, data: rows });
  } catch (error) {
    console.error("Error fetching orbit objects:", error);
    res.status(500).json({ error: "Failed to fetch orbit objects" });
  }
});

// List Earth hazards
app.get("/api/v1/earth/hazards", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const { rows } = await pool.query(
      "SELECT id, latitude, longitude, brightness, confidence, acq_date, acq_time, created_at FROM earth_hazards ORDER BY acq_date DESC, acq_time DESC LIMIT $1",
      [limit]
    );
    res.json({ count: rows.length, data: rows });
  } catch (error) {
    console.error("Error fetching earth hazards:", error);
    res.status(500).json({ error: "Failed to fetch earth hazards" });
  }
});

// Unified threat score
app.get("/api/v1/threat/unified", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT score, solar_index, earth_index, orbit_index, ts FROM unified_threat_scores ORDER BY ts DESC LIMIT 1"
    );
    
    if (rows.length === 0) {
      return res.json({ 
        score: 0, 
        solar_index: 0, 
        earth_index: 0, 
        orbit_index: 0,
        ts: null,
        message: "No threat score calculated yet. Run npm run threat:calculate"
      });
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error("Error fetching threat score:", error);
    res.status(500).json({ error: "Failed to fetch threat score" });
  }
});

// Create HTTP server and Socket.io
const http = createServer(app);
const io = new IoServer(http, { 
  cors: { origin: "*" } 
});

io.on("connection", (socket) => {
  console.log("WebSocket client connected:", socket.id);
  
  socket.on("disconnect", () => {
    console.log("WebSocket client disconnected:", socket.id);
  });
});

// Helper function to push alerts to all connected clients
export function pushAlert(payload: any) {
  io.emit("alert", payload);
  console.log("Alert pushed:", payload);
}

const PORT = process.env.PORT || 4000;
http.listen(PORT, () => {
  console.log(`🚀 ASTRA-NET API running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/v1/health`);
  console.log(`🛰️  Orbit objects: http://localhost:${PORT}/api/v1/orbit/objects`);
  console.log(`🌍 Earth hazards: http://localhost:${PORT}/api/v1/earth/hazards`);
  console.log(`⚠️  Threat score: http://localhost:${PORT}/api/v1/threat/unified`);
});