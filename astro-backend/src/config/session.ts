import session from "express-session";
import pgSession from "connect-pg-simple";
import { db } from "../database";
import { env } from "./env";

const PgStore = pgSession(session);

/**
 * PostgreSQL session store
 */
export const sessionStore = new PgStore({
    pool: db,
    tableName: "session",
    createTableIfMissing: true,
});

/**
 * Session middleware configuration
 */
export const sessionConfig: session.SessionOptions = {
    store: sessionStore,
    secret: env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: env.isProduction,
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        sameSite: "lax",
    },
    name: "astra.sid",
};
