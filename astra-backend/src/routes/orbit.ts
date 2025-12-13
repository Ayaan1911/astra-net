import express from 'express';
import { Pool } from 'pg';
import * as satellite from 'satellite.js';

const router = express.Router();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres@db:5432/astrohack'
});

/**
 * Convert TLE -> geodetic (lat, lon, height)
 * Safely guards against satellite.js returning boolean/undefined for position.
 */
function tleToLatLon(
  line1: string,
  line2: string,
  date: Date
): { lat: number; lon: number; height: number } | null {
  try {
    const satrec = satellite.twoline2satrec(line1, line2);
    const eci = satellite.propagate(satrec, date);

    // Guard: some satellite.js versions may return false/boolean for failed propagation
    if (!eci || !eci.position || typeof eci.position === 'boolean') return null;

    // Assert the shape so TypeScript and the library call are happy
    const positionEci = eci.position as unknown as { x: number; y: number; z: number };

    const gmst = satellite.gstime(date);
    const geo = satellite.eciToGeodetic(positionEci, gmst);

    // Extra safety: ensure geodetic fields exist
    if (
      geo.longitude === undefined ||
      geo.latitude === undefined ||
      geo.height === undefined
    ) {
      return null;
    }

    const lon = satellite.degreesLong(geo.longitude);
    const lat = satellite.degreesLat(geo.latitude);

    return { lat, lon, height: geo.height };
  } catch (e) {
    // If anything goes wrong with parsing/propagation, skip this TLE
    return null;
  }
}

/**
 * GET /orbit/objects
 * Return a list of satellites (id, name, tle lines)
 */
router.get('/objects', async (req, res) => {
  try {
    const limit = Math.min(parseInt((req.query.limit as string) || '200', 10), 2000);
    const out = await pool.query(
      'SELECT id, name, tle_line1, tle_line2, created_at FROM tle_objects ORDER BY created_at DESC LIMIT $1',
      [limit]
    );
    return res.json({ count: out.rowCount, rows: out.rows });
  } catch (err) {
    console.error('Error /orbit/objects', err);
    return res.status(500).json({ error: 'internal' });
  }
});

/**
 * GET /orbit/conjunctions
 * Simple POC: compute pairwise distances on current lat/lon and return near-misses
 */
router.get('/conjunctions', async (req, res) => {
  try {
    const limit = Math.min(parseInt((req.query.limit as string) || '500', 10), 2000);
    const thresholdMeters = parseFloat((req.query.threshold as string) || '10000');

    const rows = await pool.query(
      'SELECT id, tle_line1, tle_line2 FROM tle_objects ORDER BY created_at DESC LIMIT $1',
      [limit]
    );

    const now = new Date();
    const sats: { id: number; lat: number; lon: number }[] = [];

    // Convert TLEs to lat/lon (skip failed propagations)
    for (const r of rows.rows) {
      const pos = tleToLatLon(r.tle_line1, r.tle_line2, now);
      if (pos) sats.push({ id: r.id, lat: pos.lat, lon: pos.lon });
    }

    if (sats.length === 0) {
      return res.json({ scanned: 0, detected_pairs: 0, pairs: [] });
    }

    const pairs: { a: number; b: number; meters: number }[] = [];
    const R = 6371000; // Earth radius in meters
    const toRad = (x: number) => (x * Math.PI) / 180;

    // Naive O(N^2) pairwise check (fine for <= ~2000 items)
    for (let i = 0; i < sats.length; i++) {
      for (let j = i + 1; j < sats.length; j++) {
        const a = sats[i];
        const b = sats[j];

        const dLat = toRad(b.lat - a.lat);
        const dLon = toRad(b.lon - a.lon);
        const lat1 = toRad(a.lat);
        const lat2 = toRad(b.lat);

        const hav = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
        const c = 2 * Math.atan2(Math.sqrt(hav), Math.sqrt(1 - hav));
        const dist = R * c;

        if (dist <= thresholdMeters) {
          pairs.push({ a: a.id, b: b.id, meters: Math.round(dist) });
        }
      }
    }

    return res.json({ scanned: sats.length, detected_pairs: pairs.length, pairs });
  } catch (err) {
    console.error('Error /orbit/conjunctions', err);
    return res.status(500).json({ error: 'internal' });
  }
});

export default router;
