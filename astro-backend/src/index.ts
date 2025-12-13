import express from "express";
import cors from "cors";
import helmet from "helmet";
import http from "http";
import session from "express-session";

// Load config first
import { env, validateEnv, sessionConfig, corsConfig } from "./config";
validateEnv();

// Import logging
import { logger } from "./utils/logger";
import { setupRequestLogging } from "./middleware/requestLogger";
import { errorHandler } from "./middleware/errorHandler";

// Import routes
import { solarRoutes, earthRoutes, orbitRoutes, threatRoutes, healthRoutes, utsTestRoutes, ingestRoutes, alertsRoutes } from "./routes";
import { authRoutes } from "./auth";

// Import utilities
import { initWebSocket, broadcastAlert } from "./utils/websocket";
import { forecastUTS, shouldAlert, getRiskLevel } from "./utils/utsEngine";

// ---------------------------------------------
// EXPRESS APP SETUP
// ---------------------------------------------
const app = express();

// Security and parsing middleware
app.use(cors(corsConfig));
app.use(express.json());
app.use(helmet());

// ---------------------------------------------
// REQUEST LOGGING (MUST be early in middleware chain)
// ---------------------------------------------
const [requestIdMiddleware, requestLogger] = setupRequestLogging();
app.use(requestIdMiddleware);
app.use(requestLogger);

// ---------------------------------------------
// SESSION MIDDLEWARE (MUST be before routes)
// ---------------------------------------------
app.use(session(sessionConfig));

// ---------------------------------------------
// ROUTES
// ---------------------------------------------

// Health & Monitoring (no auth required)
app.use("/api/v1", healthRoutes);

// Frontend Contract Routes (ASTRA-NET Dashboard)
app.use("/api/ingest", ingestRoutes);
app.use("/api/alerts", alertsRoutes);

// Legacy API Routes (backward compatibility)
app.use("/api/v1/orbit", orbitRoutes);
app.use("/api/v1/earth", earthRoutes);
app.use("/api/v1/solar", solarRoutes);
app.use("/api/v1/threat", threatRoutes);

// AUTH ROUTES - Session-based authentication
app.use("/api/v1/auth", authRoutes);

// UTS TEST ROUTES - Development only
if (env.isDevelopment) {
  app.use("/api/v1/uts", utsTestRoutes);
  logger.info("UTS test routes mounted at /api/v1/uts (development mode)");
}

// ---------------------------------------------
// ERROR HANDLER (MUST be last middleware)
// ---------------------------------------------
app.use(errorHandler);

// ---------------------------------------------
// HTTP SERVER + WEBSOCKETS
// ---------------------------------------------
const server = http.createServer(app);
initWebSocket(server);

// ---------------------------------------------
// PERIODIC THREAT LEVEL CHECK (Laptop-2 AI Engine)
// Using new UTS Engine with fallback support
// ---------------------------------------------
async function checkThreatLevel() {
  try {
    const analysis = await forecastUTS();

    // Skip if no data yet (waiting for ingestion)
    if (analysis.uts === 0 && analysis.components.solar === 0) {
      return;
    }

    const alert = {
      uts: analysis.uts,
      components: analysis.components,
      riskLevel: getRiskLevel(analysis.uts),
      timestamp: new Date(),
      fallback: analysis.fallback || false,
    };

    // Only broadcast if above threshold or for demonstration
    if (shouldAlert(analysis.uts) || analysis.fallback) {
      broadcastAlert(alert);
      logger.info("UTS alert broadcast", { uts: analysis.uts, riskLevel: alert.riskLevel });
    }
  } catch (err) {
    logger.error("Error in UTS Checker", { error: String(err) });
  }
}

// Run every 30 seconds
setInterval(checkThreatLevel, 30000);

// ---------------------------------------------
// START SERVER
// ---------------------------------------------
server.listen(env.PORT, () => {
  logger.info(`🚀 Astra-Net Backend running on port ${env.PORT}`);
  logger.info(`Environment: ${env.NODE_ENV}`);
  if (process.env.MOCK_DB === "true") {
    logger.info("🔧 MOCK_DB mode enabled - using mock data instead of PostgreSQL");
  }
});
