import express from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { authorize } from "../middlewares/roleMiddleware.js";
import { resourceError } from "../utils/httpError.js";
import { listClientSites, getClientSite, createClientSite, updateClientSite } from "../controllers/siteController.js";

const router = express.Router();
router.use(authenticate, authorize("client"));
router.get("/", listClientSites);
router.get("/:id", getClientSite);
router.post("/", createClientSite);
router.patch("/:id", updateClientSite);
router.use(resourceError);

export default router;
