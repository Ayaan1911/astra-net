import { Router } from "express";
import { OrbitService } from "../services";

const router = Router();

router.get("/", async (req, res) => {
    try {
        const objects = await OrbitService.getLatestObjects();
        const response = OrbitService.formatForResponse(objects);
        res.json(response);
    } catch (err) {
        console.error("Orbit API error:", err);
        res.status(500).json({ error: "Orbit API error" });
    }
});

export default router;
