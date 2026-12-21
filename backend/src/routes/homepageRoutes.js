import { Router } from "express";
import { homepage } from "../controllers/homepageController";

const router = Router();

router.get("/", homepage);

export default router;
