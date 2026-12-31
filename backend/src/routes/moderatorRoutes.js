import { Router } from "express";
import { prisma } from "../config/db.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";
import { authorizeRole } from "../middlewares/authorizeRole.js";
import { getRestaurantAnalytics } from "../services/restaurantAnalytics.js";

const router = Router();

router.get("/restaurant-analytics", authenticateToken, authorizeRole("moderator"), async (_req, res) => {
  try {
    return res.json(await getRestaurantAnalytics(prisma));
  } catch (error) {
    console.error("Unable to load restaurant analytics:", error);
    return res.status(500).json({ message: "Unable to load restaurant analytics" });
  }
});

export default router;
