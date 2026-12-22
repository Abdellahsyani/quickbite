import { Router } from "express";
import {
  createOrder,
  trackOrder,
  getMyOrder,
  getAllOrders,
  updateOrderStatus,
  clearOrder,
} from "../controllers/orderController.js";
import { authorizeRole } from "../middlewares/authorizeRole.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";
import { createOrderReview } from "../controllers/orderController.js";

const router = Router();

router.post("/", createOrder);
router.get("/:id/track", trackOrder);
router.post("/:id/review", createOrderReview);
router.get("/mine", authenticateToken, getMyOrder);

router.use(authenticateToken);

router.get("/", authorizeRole("admin", "staff"), getAllOrders);
router.patch("/:id/status", authorizeRole("admin", "staff"), updateOrderStatus);
router.delete("/:id", authorizeRole("admin", "staff"), clearOrder);

export default router;
