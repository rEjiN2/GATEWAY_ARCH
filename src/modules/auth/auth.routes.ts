import { Router } from "express";
import validate from "@middleware/validate.middleware";
import { authValidation } from "./auth.validation";
import { authController } from "./auth.controller";

const router: Router = Router();

// ── Public routes (no auth required) ─────────────────────────────────────────
router.route("/register/v1").post(validate(authValidation.register), authController.register);
router.route("/login").post(validate(authValidation.login), authController.login);
router.route("/reset-password").patch(validate(authValidation.resetPassword), authController.resetPassword);
router.route("/update-password").patch(validate(authValidation.updatePassword), authController.updatePassword);
router.route("/verify-otp").post(validate(authValidation.verifyOtp), authController.verifyOtp);
router.route("/verify-forget-password-otp").post(validate(authValidation.verifyForgetPasswordOtp), authController.verifyForgetPasswordOtp);
router.route("/resend-otp").post(validate(authValidation.resendOtp), authController.resendOtp);

// ── Authenticated routes (accessed via /api/auth/*) ───────────────────────────
router.route("/logout").patch(validate(authValidation.logout), authController.logout);
router.route("/active-sessions").post(validate(authValidation.activeSessions), authController.getActiveSessions);
router.route("/logout-all-sessions").post(validate(authValidation.logoutAllSessions), authController.logoutAllSessions);
router.route("/change-password").patch(validate(authValidation.changePassword), authController.changePassword);

export default router;
