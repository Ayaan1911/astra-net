import express from 'express';
import { Pool } from 'pg';
const router = express.Router();
const pool = new Pool({ connectionString: process.env.DATABASE_URL || 'postgresql://postgres@db:5432/astrohack' });

const INDIA_BBOX = { minLon: 68.0, maxLon: 97.0, minLat: 6.0, maxLat: 36.0 };

router.get('/', async (req, res) => {
  try {
    const { region, lat, lon, radius } = req.query;
    if (region === 'india') {
      const q = `SELECT COUNT(*) AS cnt FROM earth_hazards WHERE latitude BETWEEN $1 AND $2 AND longitude BETWEEN $3 AND $4`;
      const r = await pool.query(q, [INDIA_BBOX.minLat, INDIA_BBOX.maxLat, INDIA_BBOX.minLon, INDIA_BBOX.maxLon]);
      return res.json({ region: 'india', count: Number(r.rows[0].cnt) });
    }

    if (lat && lon) {
      const rad = parseInt((radius as string) || '10000', 10);
      const sql = `
        SELECT id, latitude, longitude, brightness, confidence, acq_date, acq_time, created_at,
          ST_Distance(location::geography, ST_SetSRID(ST_Point($1,$2),4326)::geography) AS meters
        FROM earth_hazards
        WHERE ST_DWithin(location::geography, ST_SetSRID(ST_Point($1,$2),4326)::geography, $3)
        ORDER BY meters ASC
        LIMIT 200;
      `;
      const out = await pool.query(sql, [parseFloat(lon as string), parseFloat(lat as string), rad]);
      return res.json({ count: out.rowCount, rows: out.rows });
    }

    const fallback = await pool.query('SELECT id, latitude, longitude, brightness, confidence, acq_date, acq_time, created_at FROM earth_hazards ORDER BY created_at DESC LIMIT 200');
    return res.json({ count: fallback.rowCount, rows: fallback.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal' });
  }
});

export default router;
