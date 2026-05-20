import { Router } from "express";
import validate from "@middleware/validate.middleware";
import { bidValidation } from "./bid.validation";
import { bidController } from "./bid.controller";
import { clientOptionalAuth } from "@gateways/client/middleware/client-optional-auth.middleware";

const router: Router = Router();

// ── Public routes (accessed via /bid/*) ───────────────────────────────────────
router.route("/get-pre-bids").post(clientOptionalAuth, validate(bidValidation.getPreBids), bidController.getPreBids);

// ── Authenticated routes (accessed via /api/bid/*) ────────────────────────────
router.route("/get-bid").post(validate(bidValidation.getBids), bidController.getBids);
router.route("/bid-history").post(validate(bidValidation.getBidHistory), bidController.getBidHistory);

export default router;
