import axios from "axios";
import { Pool } from "pg";

const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL || "postgres://postgres:postgres@db:5432/astrohack"
});

async function ingestTLE() {
  console.log("🛰️  Starting TLE ingestion...");
  
  try {
    // Fetch active satellites from CelesTrak
    const url = "https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=tle";
    console.log(`📡 Fetching from: ${url}`);
    
    const response = await axios.get(url, { 
      timeout: 30000,
      headers: { 'User-Agent': 'ASTRA-NET/1.0' }
    });
    
    const lines = response.data
      .split(/\r?\n/)
      .map((l: string) => l.trim())
      .filter(Boolean);
    
    console.log(`📦 Received ${lines.length} lines`);
    
    let inserted = 0;
    let skipped = 0;
    
    // TLEs come in triplets: name, line1, line2
    for (let i = 0; i < lines.length; i += 3) {
      if (i + 2 >= lines.length) break;
      
      const name = lines[i];
      const line1 = lines[i + 1];
      const line2 = lines[i + 2];
      
      // Validate TLE format
      if (!line1.startsWith('1 ') || !line2.startsWith('2 ')) {
        console.warn(`⚠️  Invalid TLE format for ${name}, skipping`);
        skipped++;
        continue;
      }
      
      try {
        await pool.query(
          `INSERT INTO tle_objects (name, tle_line1, tle_line2) 
           VALUES ($1, $2, $3) 
           ON CONFLICT (tle_line1, tle_line2) DO NOTHING`,
          [name, line1, line2]
        );
        inserted++;
      } catch (error) {
        console.error(`Error inserting ${name}:`, error);
        skipped++;
      }
    }
    
    console.log(`✅ TLE ingestion complete!`);
    console.log(`   - Inserted: ${inserted}`);
    console.log(`   - Skipped: ${skipped}`);
    
  } catch (error) {
    console.error("❌ TLE ingestion failed:", error);
    process.exit(1);
  } finally {
    await pool.end();
    process.exit(0);
  }
}

ingestTLE();