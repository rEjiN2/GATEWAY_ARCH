import { Router } from "express";
import validate from "@middleware/validate.middleware";
import { auctionValidation } from "./auction.validation";
import { auctionController } from "./auction.controller";

const router: Router = Router();

router.route("/active-auctions").post(validate(auctionValidation.getActiveAuctions), auctionController.getActiveAuctions);
router.route("/auction-details").get(validate(auctionValidation.getAuctionDetails), auctionController.getAuctionDetails);
router.route("/auction-calendar").get(validate(auctionValidation.getAuctionCalendar), auctionController.getAuctionCalendar);

export default router;
