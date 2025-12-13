import { Router } from "express";
import { SolarService } from "../services";

const router = Router();

router.get("/", async (req, res) => {
    try {
        const latestSolar = await SolarService.getLatest();
        const response = SolarService.formatForResponse(latestSolar);
        res.json(response);
    } catch (err) {
        console.error("Solar route error:", err);
        res.status(500).json({ error: "Solar API error (Laptop-2 handling)" });
    }
});

export default router;
