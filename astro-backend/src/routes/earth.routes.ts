import { Router } from "express";
import { EarthService } from "../services";

const router = Router();

router.get("/", async (req, res) => {
    try {
        const latestEarth = await EarthService.getLatest();
        const response = EarthService.formatForResponse(latestEarth);
        res.json(response);
    } catch (err) {
        console.error("Earth route error:", err);
        res.status(500).json({ error: "Earth API error (Laptop-2)" });
    }
});

export default router;
