import pg from "pg";
import { env } from "./config/env";

const { Pool } = pg;

/**
 * PostgreSQL connection pool
 */
export const db = new Pool({
    connectionString: env.DATABASE_URL,
});

// Connection test
db.connect()
    .then(() => console.log("🟢 Connected to PostgreSQL"))
    .catch((err) => console.error("🔴 DB Connection Error:", err));
