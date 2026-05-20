import { Router } from "express";
import validate from "@middleware/validate.middleware";
import { masterValidation } from "./master.validation";
import { masterController } from "./master.controller";

const router: Router = Router();

router.route("/make-list").post(validate(masterValidation.getMakeList),masterController.getMakeList.bind(masterController));
router.route("/body-list").post(validate(masterValidation.getBodyList),masterController.getBodyList.bind(masterController));
router.route("/model-list").post(validate(masterValidation.getModelList),masterController.getModelList.bind(masterController));
router.route("/branch-list").post(validate(masterValidation.getBranchList),masterController.getBranchList.bind(masterController));
router.route("/buyer-limit-list").post(masterController.getBuyerLimitList.bind(masterController));
router.route("/seller-plan-list").post(validate(masterValidation.getSellerPlanList),masterController.getSellerPlanList.bind(masterController));



export default router;

