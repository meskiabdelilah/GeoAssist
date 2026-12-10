import express from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { authorize } from "../middlewares/roleMiddleware.js";
import { resourceError } from "../utils/httpError.js";
import { listClientInterventions, getClientIntervention, createClientIntervention } from "../controllers/interventionController.js";

const router = express.Router();
router.use(authenticate, authorize("client"));
router.get("/", listClientInterventions);
router.get("/:id", getClientIntervention);
router.post("/", createClientIntervention);
router.use(resourceError);

export default router;
