import { CorsOptions } from "cors";
import { env } from "./env";

/**
 * CORS configuration - supports multiple origins for development
 */
const allowedOrigins = [
    env.CORS_ORIGIN,
    "http://localhost:5173", // Vite dev server
    "http://localhost:3000", // CRA dev server
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
];

export const corsConfig: CorsOptions = {
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps or curl)
        if (!origin) return callback(null, true);
        
        if (allowedOrigins.includes(origin) || env.isDevelopment) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true, // Required for session cookies
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
};
