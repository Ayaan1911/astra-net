import { Router } from "express";

const router = Router();

/**
 * GET /health
 * Basic health check endpoint
 */
router.get("/health", (req, res) => {
    res.json({
        status: "ok",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        requestId: req.id,
    });
});

/**
 * GET /metrics
 * Basic system metrics endpoint
 */
router.get("/metrics", (req, res) => {
    const memoryUsage = process.memoryUsage();

    res.json({
        nodeVersion: process.version,
        platform: process.platform,
        pid: process.pid,
        uptime: process.uptime(),
        memory: {
            heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024) + " MB",
            heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024) + " MB",
            rss: Math.round(memoryUsage.rss / 1024 / 1024) + " MB",
        },
        cpu: process.cpuUsage(),
        timestamp: new Date().toISOString(),
    });
});

/**
 * GET /ready
 * Readiness probe for Kubernetes/container orchestration
 */
router.get("/ready", (req, res) => {
    // Add database connectivity check here if needed
    res.json({
        ready: true,
        timestamp: new Date().toISOString(),
    });
});

export default router;
