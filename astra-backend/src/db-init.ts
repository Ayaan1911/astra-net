import { Pool } from "pg";

const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL || "postgres://postgres:postgres@db:5432/astrohack"
});

async function init() {
  console.log("🔧 Initializing database...");
  
  try {
    // Enable PostGIS extension
    await pool.query(`CREATE EXTENSION IF NOT EXISTS postgis;`);
    console.log("✅ PostGIS extension enabled");

    // Create TLE objects table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tle_objects (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        tle_line1 TEXT NOT NULL,
        tle_line2 TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT now(),
        UNIQUE(tle_line1, tle_line2)
      );
    `);
    console.log("✅ Table created: tle_objects");

    // Create solar events table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS solar_events (
        id SERIAL PRIMARY KEY,
        source TEXT NOT NULL,
        event_type TEXT,
        magnitude TEXT,
        ts TIMESTAMP,
        raw JSONB,
        created_at TIMESTAMP DEFAULT now()
      );
    `);
    console.log("✅ Table created: solar_events");

    // Create earth hazards table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS earth_hazards (
        id SERIAL PRIMARY KEY,
        latitude DOUBLE PRECISION,
        longitude DOUBLE PRECISION,
        brightness DOUBLE PRECISION,
        confidence INTEGER,
        acq_date DATE,
        acq_time TIME,
        satellite TEXT,
        instrument TEXT,
        location GEOGRAPHY(POINT, 4326),
        created_at TIMESTAMP DEFAULT now()
      );
      
      CREATE INDEX IF NOT EXISTS idx_earth_hazards_location 
      ON earth_hazards USING GIST(location);
      
      CREATE INDEX IF NOT EXISTS idx_earth_hazards_date 
      ON earth_hazards(acq_date DESC);
    `);
    console.log("✅ Table created: earth_hazards");

    // Create unified threat scores table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS unified_threat_scores (
        id SERIAL PRIMARY KEY,
        score DOUBLE PRECISION NOT NULL,
        solar_index DOUBLE PRECISION DEFAULT 0,
        earth_index DOUBLE PRECISION DEFAULT 0,
        orbit_index DOUBLE PRECISION DEFAULT 0,
        ts TIMESTAMP DEFAULT now()
      );
      
      CREATE INDEX IF NOT EXISTS idx_threat_scores_ts 
      ON unified_threat_scores(ts DESC);
    `);
    console.log("✅ Table created: unified_threat_scores");

    console.log("🎉 Database initialization complete!");
    
  } catch (error) {
    console.error("❌ Database initialization failed:", error);
    process.exit(1);
  } finally {
    await pool.end();
    process.exit(0);
  }
}

init();