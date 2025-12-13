import axios from "axios";
import { Pool } from "pg";

const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL || "postgres://postgres:postgres@db:5432/astrohack"
});

async function ingestSolar() {
  console.log("☀️  Starting solar events ingestion...");
  
  try {
    // Using NOAA SWPC solar flare feed (public, no API key needed)
    const url = "https://services.swpc.noaa.gov/json/goes/primary/xrays-7-day.json";
    console.log(`📡 Fetching from: ${url}`);
    
    const response = await axios.get(url, { 
      timeout: 15000,
      headers: { 'User-Agent': 'ASTRA-NET/1.0' }
    });
    
    const events = response.data || [];
    console.log(`📦 Received ${events.length} solar measurements`);
    
    let inserted = 0;
    
    // Process last 100 significant events
    const significantEvents = events
      .filter((e: any) => parseFloat(e.flux) > 1e-7) // Filter low-significance events
      .slice(-100);
    
    for (const event of significantEvents) {
      try {
        // Determine magnitude class
        const flux = parseFloat(event.flux);
        let magnitude = 'A';
        if (flux >= 1e-4) magnitude = 'X';
        else if (flux >= 1e-5) magnitude = 'M';
        else if (flux >= 1e-6) magnitude = 'C';
        else if (flux >= 1e-7) magnitude = 'B';
        
        await pool.query(
          `INSERT INTO solar_events (source, event_type, magnitude, ts, raw) 
           VALUES ($1, $2, $3, $4, $5)`,
          [
            'NOAA-SWPC',
            'X-ray',
            magnitude,
            new Date(event.time_tag),
            event
          ]
        );
        inserted++;
      } catch (error) {
        console.error(`Error inserting solar event:`, error);
      }
    }
    
    console.log(`✅ Solar events ingestion complete!`);
    console.log(`   - Inserted: ${inserted} events`);
    
  } catch (error) {
    console.error("❌ Solar ingestion failed:", error);
    console.log("ℹ️  Inserting fallback stub data...");
    
    // Fallback: insert stub data for demo
    try {
      await pool.query(
        `INSERT INTO solar_events (source, event_type, magnitude, ts, raw) 
         VALUES ($1, $2, $3, $4, $5)`,
        [
          'STUB',
          'X-ray',
          'M1.0',
          new Date(),
          { note: "Fallback demo data - API unavailable" }
        ]
      );
      console.log("✅ Stub solar data inserted");
    } catch (stubError) {
      console.error("Failed to insert stub:", stubError);
    }
  } finally {
    await pool.end();
    process.exit(0);
  }
}

ingestSolar();