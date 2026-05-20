import { Router } from "express";
import validate from "@middleware/validate.middleware";
import { inventoryValidation } from "./inventory.validation";
import { inventoryController } from "./inventory.controller";

const router: Router = Router();

// ── Public routes ─────────────────────────────────────────────────────────────
router.route("/get-auction-vehicles").post(validate(inventoryValidation.getAuctionVehicles), inventoryController.getAuctionVehicles);
router.route("/inventory-details").get(validate(inventoryValidation.getInventoryDetails), inventoryController.getInventoryDetails);

// ── Authenticated routes (accessed via /api/inventory/*) ─────────────────────
router.route("/watchlistadd").post(validate(inventoryValidation.watchlistAdd), inventoryController.watchlistAdd);
router.route("/watchlistdelete").delete(validate(inventoryValidation.watchlistDelete), inventoryController.watchlistDelete);
router.route("/watchlistlist").post(validate(inventoryValidation.watchlistList), inventoryController.watchlistList);

export default router;
