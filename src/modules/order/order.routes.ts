import { Router } from "express";
import validate from "@middleware/validate.middleware";
import { orderValidation } from "./order.validation";
import { orderController } from "./order.controller";

const router: Router = Router();

// ── Authenticated routes (accessed via /api/order/*) ──────────────────────────
router.route("/create").post(validate(orderValidation.createOrder), orderController.createOrder);
router.route("/list").post(validate(orderValidation.getOrders), orderController.getOrders);
router.route("/buyer-analytics").post(validate(orderValidation.buyerAnalytics), orderController.getBuyerAnalytics);
router.route("/transaction-analytics").post(validate(orderValidation.transactionAnalytics), orderController.getTransactionAnalytics);

export default router;
