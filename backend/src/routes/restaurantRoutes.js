import { Router } from "express";
import {
  getPublicRestaurant,
  getOwnerRestaurantProfile,
  updateRestaurantProfile,
} from "../controllers/restaurantController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";
import { authorizeRole } from "../middlewares/authorizeRole.js";
import { uploadRestaurantProfile } from "../middlewares/uploadMiddleware.js";

const router = Router();

router.get("/profile", authenticateToken, authorizeRole("admin"), getOwnerRestaurantProfile);
router.patch(
  "/profile",
  authenticateToken,
  authorizeRole("admin"),
  uploadRestaurantProfile,
  updateRestaurantProfile,
);
router.get("/:restaurantId", getPublicRestaurant);

export default router;
