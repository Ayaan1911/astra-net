// src/calculate-threat-score.ts
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@db:5432/astrohack',
});

/**
 * Converts solar index -> human-readable impact messages.
 */
function solarImpactMessages(solarIndex: number) {
  if (solarIndex >= 9) {
    return ['⚠️ EXTREME: High risk of widespread GPS disruption, HF radio blackouts, and potential power-grid impacts.'];
  }
  if (solarIndex >= 7) {
    return ['⚠️ HIGH: Increased GPS errors and HF communications interruptions likely. Aviation/telecom should monitor.'];
  }
  if (solarIndex >= 5) {
    return ['⚠️ MODERATE: Possible short outages or accuracy degradation for sensitive navigation/comms.'];
  }
  return ['ℹ️ Solar conditions nominal.'];
}

/**
 * Normalizes and clamps values into a 0..10 range reliably.
 */
function clampTo10(v: number) {
  if (!isFinite(v) || Number.isNaN(v)) return 0;
  return Math.max(0, Math.min(10, v));
}

export async function calculateThreatScore(): Promise<{
  score: number;
  solarIndex: number;
  earthIndex: number;
  orbitIndex: number;
  level: string;
  meta: any;
}> {
  console.log('⚠️  Calculating Unified Threat Score...');

  // defaults
  let solarIndex = 0;
  let earthIndex = 0;
  let orbitIndex = 0;

  try {
    // 1) Solar: map most recent flare (24h) to a score
    const solarRes = await pool.query(`
      SELECT
        CASE
          WHEN magnitude LIKE 'X%' THEN 10
          WHEN magnitude LIKE 'M%' THEN 6
          WHEN magnitude LIKE 'C%' THEN 3
          WHEN magnitude LIKE 'B%' THEN 1
          ELSE 0
        END AS score,
        magnitude, ts
      FROM solar_events
      WHERE ts > NOW() - INTERVAL '24 hours'
      ORDER BY ts DESC
      LIMIT 1
    `);

    if (solarRes.rows.length > 0) {
      solarIndex = clampTo10(Number(solarRes.rows[0].score || 0));
    } else {
      solarIndex = 0;
    }
    console.log(`☀️  Solar Index: ${solarIndex}/10`);

    // 2) Earth: count recent fires and average confidence
    const earthRes = await pool.query(`
      SELECT COUNT(*)::int AS cnt, COALESCE(AVG(confidence),0)::float AS avg_conf
      FROM earth_hazards
      WHERE acq_date > CURRENT_DATE - INTERVAL '7 days'
    `);

    const fireCount = Number(earthRes.rows[0]?.cnt || 0);
    const avgConfidence = Number(earthRes.rows[0]?.avg_conf || 0);

    // Improved normalization:
    // - Base: fireCount scaled by a sensible factor (e.g., /50) so 50 fires -> value ~1
    // - Confidence normalized to 0..1 by dividing by 100 (assuming confidence is 0-100)
    // - earthIndex = clamp( (fireCount/50) * (avgConfidence/100) * 10 )
    const rawEarth = (fireCount / 50) * (avgConfidence / 100) * 10;
    earthIndex = clampTo10(rawEarth);
    console.log(`🌍 Earth Hazard Index: ${earthIndex.toFixed(2)}/10 (${fireCount} fires, avg_conf=${avgConfidence.toFixed(1)})`);

    // 3) Orbit: total TLE count (safer than 'created last 7 days')
    const orbitRes = await pool.query(`SELECT COUNT(*)::int AS cnt FROM tle_objects`);
    const orbitTotal = Number(orbitRes.rows[0]?.cnt || 0);

    // Normalize: e.g., 10k objects -> 10; so orbitIndex = clamp(total / 1000)
    // but cap sensibly: use log scale to avoid huge swings
    const orbitIndexRaw = Math.log10(Math.max(1, orbitTotal)) - 2; // log10(100) -2 = 0
    const orbitIndexScaled = orbitIndexRaw * 2.5; // tune factor to map to 0..10
    orbitIndex = clampTo10(orbitIndexScaled);
    console.log(`🛰️  Orbit Congestion Index: ${orbitIndex.toFixed(2)}/10 (${orbitTotal} objects)`);

    // 4) Unified score (weighted)
    const unifiedRaw = solarIndex * 0.5 + earthIndex * 0.3 + orbitIndex * 0.2;
    const unifiedScore = Math.round(unifiedRaw * 100) / 100; // 2 decimals
    console.log(`\n📊 Unified Threat Score: ${unifiedScore.toFixed(2)}/10`);

    // 5) Threat level label
    let level = 'LOW';
    if (unifiedScore >= 7) level = 'CRITICAL';
    else if (unifiedScore >= 5) level = 'HIGH';
    else if (unifiedScore >= 3) level = 'MODERATE';
    console.log(`🚨 Threat Level: ${level}`);

    // 6) Prepare meta & impact messages
    const impact = solarImpactMessages(solarIndex);
    const meta = {
      counts: { fireCount, orbitTotal },
      avgConfidence,
      solarSample: solarRes.rows.length > 0 ? { magnitude: solarRes.rows[0].magnitude, ts: solarRes.rows[0].ts } : null,
      impact,
      computed: { solarIndex, earthIndex, orbitIndex, unifiedScore },
    };

    // 7) Persist with ts and meta (use parameterized query)
    await pool.query(
      `INSERT INTO unified_threat_scores (score, solar_index, earth_index, orbit_index, ts, meta)
       VALUES ($1, $2, $3, $4, NOW(), $5)`,
      [unifiedScore, solarIndex, earthIndex, orbitIndex, meta]
    );

    console.log('✅ Threat score calculation complete and persisted.');
    return { score: unifiedScore, solarIndex, earthIndex, orbitIndex, level, meta };
  } catch (err) {
    console.error('❌ Threat score calculation failed:', err);
    throw err;
  } 
  // DO NOT close the pool here if this module will be used by the long-running API.
}
 
// CLI runner — if you run `node dist/calculate-threat-score.js` it will execute once.
calculateThreatScore();

