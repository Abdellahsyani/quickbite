import { Router } from "express";
import { homepage } from "../controllers/homepageController.js";

const router = Router();

router.get("/", homepage);

export default router;
