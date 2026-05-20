import { Router } from "express";
import validate from "@middleware/validate.middleware";
import { contactValidation } from "./contact.validation";
import { contactController } from "./contact.controller";

const router: Router = Router();

// ── Authenticated routes (accessed via /api/contact-us/*) ─────────────────────
router.route("/ticket").post(validate(contactValidation.createTicket), contactController.createTicket);
router.route("/ticket").get(validate(contactValidation.getTickets), contactController.getTickets);
router.route("/tickets").post(validate(contactValidation.getAllTickets), contactController.getAllTickets);
router.route("/ticket/:id").patch(validate(contactValidation.updateTicket), contactController.updateTicket);
router.route("/buyerQueries/:userId").get(contactController.getBuyerQueries);
router.route("/getTicektComments").get(validate(contactValidation.getTicketComments), contactController.getTicketComments);

export default router;
