import express from 'express';
import { Pool } from 'pg';
const router = express.Router();
const pool = new Pool({ connectionString: process.env.DATABASE_URL || 'postgresql://postgres@db:5432/astrohack' });

router.get('/', async (req, res) => {
  try {
    const limit = Math.min(parseInt((req.query.limit as string) || '200', 10), 2000);
    const out = await pool.query('SELECT id, source, event_type, magnitude, ts, created_at, raw FROM solar_events ORDER BY ts DESC LIMIT $1', [limit]);
    return res.json({ count: out.rowCount, rows: out.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal' });
  }
});

export default router;
