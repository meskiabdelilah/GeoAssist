import express from "express";
import { loginController,meController } from "../controllers/authController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { authorize } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.post("/login", loginController);
router.get("/me",authenticate, meController);

export default router;