// src/ingest-earth.ts (DEMO-FRIENDLY)
import fs from "fs";
import path from "path";
import axios from "axios";
import { parse } from "csv-parse/sync";
import { Pool } from "pg";
import https from "https";

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgresql://postgres:postgres@db:5432/astrohack",
});

const MAP_KEY = process.env.FIRMS_MAP_KEY ?? "";
const DEMO_MODE = (process.env.DEMO_EARTH ?? "").toLowerCase() === "true";

const DATA_DIR = path.resolve(process.cwd(), "data");
const SAMPLE_GLOBAL = path.join(DATA_DIR, "sample_firms.csv");
const SAMPLE_INDIA = path.join(DATA_DIR, "sample_firms_india.csv");

// endpoints if not demo
const VIIRS_GLOBAL_URL = `https://firms.modaps.eosdis.nasa.gov/api/csv/viirs/?key=${MAP_KEY}&source=global&time_window=24`;
const VIIRS_INDIA_URL = `https://firms.modaps.eosdis.nasa.gov/api/csv/viirs/?key=${MAP_KEY}&source=India&time_window=24`;

function isIndia(lat: number, lon: number) {
  return lat >= 6 && lat <= 36 && lon >= 68 && lon <= 97;
}

function parseFirmsCsv(csvText: string) {
  const records = parse(csvText, { columns: true, skip_empty_lines: true }) as Record<
    string,
    string
  >[];

  const out: {
    latitude: number;
    longitude: number;
    brightness: number | null;
    confidence: number | null;
    acq_date: string;
    acq_time: string;
    satellite: string | null;
    instrument: string | null;
    is_india: boolean;
  }[] = [];

  for (const r of records) {
    const lat = parseFloat(r.latitude ?? r.lat ?? r.LAT ?? "");
    const lon = parseFloat(r.longitude ?? r.lon ?? r.LONG ?? "");
    if (!isFinite(lat) || !isFinite(lon)) continue;

    const brightness = r.brightness ? Number(r.brightness) : r["Bright_ti4"] ? Number(r["Bright_ti4"]) : null;
    const confRaw = r.confidence ?? r.confidence_percent ?? r.confidence_val ?? "";
    const confidence = confRaw === "" ? null : Number(confRaw);

    const acq_date = (r.acq_date ?? r["Acq_Date"] ?? "").toString();
    let acq_time_raw = (r.acq_time ?? r["Acq_Time"] ?? "").toString();
    if (acq_time_raw.length === 4 && /^\d{4}$/.test(acq_time_raw)) {
      acq_time_raw = acq_time_raw.slice(0, 2) + ":" + acq_time_raw.slice(2, 4) + ":00";
    } else if (/^\d{6}$/.test(acq_time_raw)) {
      acq_time_raw = acq_time_raw.slice(0, 2) + ":" + acq_time_raw.slice(2, 4) + ":" + acq_time_raw.slice(4, 6);
    }

    out.push({
      latitude: lat,
      longitude: lon,
      brightness: brightness ?? null,
      confidence: confidence ?? null,
      acq_date: acq_date || "",
      acq_time: acq_time_raw || "",
      satellite: (r.satellite ?? r.SATELLITE ?? r.sensor ?? null) || null,
      instrument: (r.instrument ?? r.INSTRUMENT ?? null) || null,
      is_india: isIndia(lat, lon),
    });
  }

  return out;
}

async function fetchRemoteCsv(url: string, httpsAgent?: any) {
  const resp = await axios.get(url, { responseType: "text", timeout: 20000, httpsAgent });
  return resp.data as string;
}

export default async function ingestEarthFirms() {
  console.log(`🔁 Starting FIRMS ingest — mode: ${DEMO_MODE ? "DEMO" : "LIVE"}`);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM earth_hazards WHERE created_at < NOW() - INTERVAL '48 hours';");

    let globalRows: any[] = [];
    let indiaRows: any[] = [];

    if (DEMO_MODE || !MAP_KEY) {
      // read local files
      console.log("ℹ️ Using local demo CSVs:", SAMPLE_GLOBAL, SAMPLE_INDIA);
      if (fs.existsSync(SAMPLE_GLOBAL)) {
        const txt = fs.readFileSync(SAMPLE_GLOBAL, "utf8");
        globalRows = parseFirmsCsv(txt);
      } else {
        console.warn("⚠️ sample global CSV missing:", SAMPLE_GLOBAL);
      }
      if (fs.existsSync(SAMPLE_INDIA)) {
        const txt = fs.readFileSync(SAMPLE_INDIA, "utf8");
        indiaRows = parseFirmsCsv(txt);
      } else {
        console.warn("⚠️ sample india CSV missing:", SAMPLE_INDIA);
      }
    } else {
      // live fetch — prefer IPv4 agent to avoid some Docker issues
      const httpsAgent = new https.Agent({ family: 4 });
      console.log("ℹ️ Fetching FIRMS remote CSVs (MAP_KEY present)");
      const [g, i] = await Promise.all([
        fetchRemoteCsv(VIIRS_GLOBAL_URL, httpsAgent),
        fetchRemoteCsv(VIIRS_INDIA_URL, httpsAgent),
      ]);
      globalRows = parseFirmsCsv(g);
      indiaRows = parseFirmsCsv(i);
    }

    console.log(`Parsed: global=${globalRows.length}, india=${indiaRows.length}`);

    const seen = new Set<string>();
    const merged: typeof globalRows = [];

    function addRows(rows: typeof globalRows) {
      for (const r of rows) {
        const key = `${r.latitude}|${r.longitude}|${r.acq_date}|${r.acq_time}`;
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(r);
        }
      }
    }
    addRows(globalRows);
    addRows(indiaRows);

    console.log(`Unique merged: ${merged.length}`);

    // batch insert
    const batch = 300;
    for (let i = 0; i < merged.length; i += batch) {
      const chunk = merged.slice(i, i + batch);
      const vals: any[] = [];
      const placeholders: string[] = [];

      chunk.forEach((r, idx) => {
        const p = idx * 10;
        vals.push(r.latitude, r.longitude, r.brightness, r.confidence, r.acq_date, r.acq_time, r.satellite, r.instrument, r.is_india);
        placeholders.push(`($${p + 1}, $${p + 2}, $${p + 3}, $${p + 4}, $${p + 5}, $${p + 6}, $${p + 7}, $${p + 8}, $${p + 9}, ST_SetSRID(ST_Point($${p + 2}, $${p + 1}),4326))`);
      });

      const q = `
        INSERT INTO earth_hazards
        (latitude, longitude, brightness, confidence, acq_date, acq_time, satellite, instrument, is_india, location)
        VALUES ${placeholders.join(",")}
      `;
      if (vals.length > 0) await client.query(q, vals);
    }

    await client.query("COMMIT");
    console.log(`✅ Ingest complete. Inserted ${merged.length} unique records (kept last 48 hrs).`);
    return { inserted: merged.length };
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("❌ Ingest failed", err);
    throw err;
  } finally {
    client.release();
  }
}

// run when invoked directly (ESM friendly)
if (import.meta.url.endsWith("/dist/ingest-earth.js") || import.meta.url.endsWith("/src/ingest-earth.ts")) {
  ingestEarthFirms()
    .then((r) => {
      console.log("Done", r);
      setTimeout(() => process.exit(0), 200);
    })
    .catch((e) => {
      console.error(e);
      setTimeout(() => process.exit(1), 200);
    });
}
