import { Router } from "express";
import validate from "@middleware/validate.middleware";
import { userValidation } from "./user.validation";
import { userController } from "./user.controller";

const router: Router = Router();

// ── Public routes ─────────────────────────────────────────────────────────────
router.route("/check-valid").post(validate(userValidation.checkValid), userController.checkValid);

// ── Authenticated routes (accessed via /api/user/*) ───────────────────────────
router.route("/accept-terms").post(userController.acceptTerms);
router.route("/me").get(userController.getMe);
router.route("/send-otp").post(validate(userValidation.sendOtp), userController.sendOtp);
router.route("/update").patch(validate(userValidation.updateUser), userController.updateUser);

export default router;
