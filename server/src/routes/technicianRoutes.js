import express from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { authorize } from "../middlewares/roleMiddleware.js";
import { resourceError } from "../utils/httpError.js";
import { setAvailability } from "../controllers/technicianController.js";

const router = express.Router();
router.patch("/me/availability", authenticate, authorize("technician"), setAvailability);
router.use(resourceError);

export default router;
