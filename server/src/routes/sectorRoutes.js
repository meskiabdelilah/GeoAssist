import express from "express";
import { getActiveSectors } from "../controllers/sectorController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { authorize } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.get("/", authenticate, authorize("client"), getActiveSectors);

export default router;
