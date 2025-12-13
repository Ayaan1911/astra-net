import { Router } from "express";
import { ThreatService } from "../services";

const router = Router();

router.get("/unified", async (req, res) => {
    try {
        const analysis = await ThreatService.getFullAnalysis();
        res.json(analysis);
    } catch (err) {
        console.error("UTS route error:", err);
        res.status(500).json({ error: "Threat API error (Laptop-2)", details: String(err) });
    }
});

export default router;
